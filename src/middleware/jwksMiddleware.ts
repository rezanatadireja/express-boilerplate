import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import jwksClient from 'jwks-rsa'
import { AppError } from '@/utils/appError'
import { ErrorCode } from '@/utils/errorCodes'
import { logger } from '@/config/logger'
import { ENV } from '@/config/env'
import axios from 'axios'
import { authClientService } from '@/services/authClient.service'
import { redisClient } from '@/config/redis'

interface JWKSPayload {
    sub: string // user_id
    iss: string
    aud: string
    exp: number
    iat: number
    scope: string
    typ: string
    client_id: string
}

interface UserServiceAccess {
    serviceName: string
    hasAccess: boolean
    roles: string[]
    permissions: string[]
    oauthClient?: {
        clientId: string
    }
}

interface RawServiceAccess {
    serviceName: string
    roles?: Array<{ name: string }>
    permissions?: Array<{ name: string }>
    oauthClient?: {
        clientId: string
    }
}

interface JWKSUserWithService extends JWKSPayload {
    serviceAccess?: UserServiceAccess[]
    hasRequiredAccess?: boolean
    currentServiceAccess?: UserServiceAccess
}

declare module 'express-serve-static-core' {
    interface Request {
        jwksUser: JWKSUserWithService
    }
}

// JWKS Client configuration
const client = jwksClient({
    jwksUri: ENV.JWKS_URI,
    requestHeaders: {},
    timeout: 30000,
    cache: true,
    cacheMaxEntries: 5,
    cacheMaxAge: 600000,
    rateLimit: true,
    jwksRequestsPerMinute: 10,
})

/**
 * Fetch user service access from auth-service
 */
// Add function to get service token
// Replace the existing getServiceToken function
async function getServiceToken(): Promise<string> {
    try {
        // Use dynamic client lookup with fallback
        try {
            return await authClientService.getServiceToken()
        } catch (dynamicError) {
            console.warn('Dynamic client lookup failed, falling back to env vars:', dynamicError)

            // Fallback to environment variables if available
            const clientId = ENV.OAUTH_CLIENT_ID
            const clientSecret = ENV.OAUTH_CLIENT_SECRET

            if (!clientId || !clientSecret) {
                throw new Error('No client credentials available (neither dynamic nor env vars)')
            }

            console.log('Using fallback environment variables for OAuth client')

            const formData = new URLSearchParams()
            formData.set('grantType', 'client_credentials')
            formData.set('clientId', clientId)
            formData.set('clientSecret', clientSecret)

            const response = await axios.post(`${ENV.AUTH_SERVICE_URL}/api/oauth/token`, formData.toString(), {
                timeout: 10000,
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            })

            logger.info('Successfully fetched service token', {
                response: response.data,
            })

            // Fix: Access the nested access_token from the wrapped response
            const accessToken = response.data?.data?.accessToken || response.data?.accessToken

            if (!accessToken) {
                throw new Error('No access token in response')
            }

            return accessToken
        }
    } catch (error) {
        console.error('Failed to get service token:', error)
        throw error
    }
}

// Update getUserServiceAccess to use service token with Redis caching
async function getUserServiceAccess(
    userId: string,
    tokenService?: string,
    tokenType: string = 'user',
    tokenExp?: number,
): Promise<UserServiceAccess[]> {
    const userCacheKey = `user_service_access:${userId}`
    const clientCacheKey = `client_service_access:${userId}`
    const nowSec = Math.floor(Date.now() / 1000)
    const ttl = tokenExp && tokenExp > nowSec ? Math.max(tokenExp - nowSec, 1) : 5 * 60

    try {
        if (tokenType == 'client') {
            // Logic for client type
            const clientCached = await redisClient.get(clientCacheKey)
            if (clientCached) {
                logger.debug(`User service access retrieved from client cache ${clientCacheKey}`)
                return JSON.parse(clientCached)
            }

            try {
                const formData = new URLSearchParams()
                if (tokenService) {
                    formData.append('token', tokenService)
                }

                const responseClient = await axios.post(
                    `${ENV.AUTH_SERVICE_URL}/api/oauth/client/validate`,
                    formData.toString(),
                    {
                        headers: {
                            Authorization: `Bearer ${tokenService}`,
                            'Content-Type': 'application/x-www-form-urlencoded',
                        },
                    },
                )

                if (responseClient.status === 200) {
                    // console.log(`data : ${responseClient.data.data}`)
                    const clientData = responseClient.data.data

                    const clientAccess: UserServiceAccess = {
                        serviceName: clientData.serviceName,
                        hasAccess: true,
                        roles: clientData.roles || [],
                        permissions: clientData.permissions || [],
                        oauthClient: {
                            clientId: clientData.clientId,
                        },
                    }

                    const serviceAccess = [clientAccess]

                    await redisClient.setEx(clientCacheKey, ttl, JSON.stringify(serviceAccess))

                    return serviceAccess
                }
            } catch (clientError) {
                logger.warn(
                    `Client validation failed error: ${clientError instanceof Error ? clientError.message : 'Unknown error'}`,
                )
                throw clientError
            }
        } else {
            // Logic for user type
            const userCached = await redisClient.get(userCacheKey)
            if (userCached) {
                logger.debug('User service access retrieved from user cache', { userId })
                return JSON.parse(userCached)
            }

            const serviceToken = await getServiceToken()

            try {
                const response = await axios.get(`${ENV.AUTH_SERVICE_URL}/api/users/${userId}/service-access`, {
                    headers: {
                        Authorization: `Bearer ${serviceToken}`,
                    },
                })

                const result = response.data
                let serviceAccess: UserServiceAccess[] = []
                let rawServiceAccess: RawServiceAccess[] = []

                if (result.data && result.data.serviceAccess && Array.isArray(result.data.serviceAccess)) {
                    rawServiceAccess = result.data.serviceAccess as RawServiceAccess[]
                } else if (result.serviceAccess && Array.isArray(result.serviceAccess)) {
                    rawServiceAccess = result.serviceAccess as RawServiceAccess[]
                }

                const serviceMap = new Map<string, UserServiceAccess>()

                rawServiceAccess.forEach((service) => {
                    const serviceName = service.serviceName
                    if (!serviceMap.has(serviceName)) {
                        serviceMap.set(serviceName, {
                            serviceName,
                            hasAccess: true,
                            roles: [],
                            permissions: [],
                            ...(service.oauthClient && {
                                oauthClient: {
                                    clientId: service.oauthClient.clientId,
                                },
                            }),
                        })
                    }

                    const existingService = serviceMap.get(serviceName)!

                    if (!existingService.oauthClient && service.oauthClient) {
                        existingService.oauthClient = {
                            clientId: service.oauthClient.clientId,
                        }
                    }

                    if (service.roles && Array.isArray(service.roles)) {
                        service.roles.forEach((role) => {
                            const roleName = role.name
                            if (!existingService.roles.includes(roleName)) existingService.roles.push(roleName)
                        })
                    }

                    if (service.permissions && Array.isArray(service.permissions)) {
                        service.permissions.forEach((permission) => {
                            const permissionName = permission.name
                            if (!existingService.permissions.includes(permissionName))
                                existingService.permissions.push(permissionName)
                        })
                    }
                })

                serviceAccess = Array.from(serviceMap.values())

                if (serviceAccess.length > 0) {
                    await redisClient.setEx(userCacheKey, ttl, JSON.stringify(serviceAccess))
                    logger.debug('User service access cached in Redis', { userId })
                }

                return serviceAccess
            } catch (userError) {
                throw userError
            }
        }
    } catch (error) {
        logger.error('Error fetching user service access', {
            userId,
            error: error instanceof Error ? error.message : 'Unknown error',
        })
        return []
    }
    return []
}

/**
 * Enhanced JWKS middleware dengan user service access validation
 * @param requiredService - Service yang diperlukan untuk akses (default: 'simuci-service')
 */
export const requireJWKS = (requiredService: string = 'simuci-service') => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const authHeader = req.headers.authorization

            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                throw new AppError('Access token is required', 401, ErrorCode.UNAUTHORIZED)
            }

            const token = authHeader.substring(7)

            // Test JWKS endpoint accessibility
            try {
                await client.getSigningKeys()
            } catch (keysError) {
                const errorMessage = keysError instanceof Error ? keysError.message : 'Unknown error'
                throw new AppError(
                    `Failed to fetch signing keys from JWKS: ${errorMessage}`,
                    500,
                    ErrorCode.INTERNAL_SERVER_ERROR,
                )
            }

            // Get signing key from JWKS
            interface JwtHeader {
                kid?: string
                alg?: string
                typ?: string
            }

            type GetKeyCallback = (err: Error | null, key?: string | Buffer) => void

            const getKey = (header: JwtHeader, callback: GetKeyCallback) => {
                if (!header.kid) {
                    return callback(new Error('No kid found in token header'))
                }

                client.getSigningKey(header.kid, (err, key) => {
                    if (err) {
                        return callback(err)
                    }

                    if (!key) {
                        return callback(new Error('No signing key found'))
                    }

                    const signingKey = 'publicKey' in key ? key.publicKey : key.rsaPublicKey
                    callback(null, signingKey)
                })
            }

            // Verify JWT token
            const verifyToken = (): Promise<JWKSPayload> => {
                return new Promise((resolve, reject) => {
                    jwt.verify(
                        token,
                        getKey,
                        {
                            audience: ENV.JWKS_AUDIENCE,
                            issuer: ENV.JWKS_ISSUER,
                            algorithms: ['RS256'],
                        },
                        (err, decoded) => {
                            if (err) {
                                return reject(
                                    new AppError(
                                        `JWT verification failed: ${err.message}`,
                                        401,
                                        ErrorCode.UNAUTHORIZED,
                                    ),
                                )
                            }

                            const payload = decoded as JWKSPayload

                            if (!payload.sub || !payload.client_id) {
                                return reject(new AppError('Invalid token payload', 401, ErrorCode.UNAUTHORIZED))
                            }

                            resolve(payload)
                        },
                    )
                })
            }

            // Verify token
            const payload = await verifyToken()

            // Get user service access
            const userServiceAccess = await getUserServiceAccess(payload.sub, token, payload.typ, payload.exp)

            logger.info(
                `User service access retrieved for user ${payload.sub} : ${userServiceAccess} for service ${requiredService}`,
            )

            for (const access of userServiceAccess) {
                logger.info(`Service access: ${access.serviceName} - ${access.permissions.join(', ')}`)
            }

            // Attach enhanced user info to request
            req.jwksUser = {
                ...payload,
                serviceAccess: userServiceAccess,
                // hasRequiredAccess: hasAccess,
            }

            next()
        } catch (error) {
            console.error('JWKS Middleware Error:', error)

            if (error instanceof AppError) {
                return next(error)
            }

            next(new AppError('Authentication failed', 500, ErrorCode.INTERNAL_SERVER_ERROR))
        }
    }
}

// Convenience middlewares untuk different services
// simuci-service, tte-service, all-services
// all-services adalah service yang memiliki akses ke semua service
// add service-name to requireJWKS
export const requireSimuciJWKS = requireJWKS('simuci-service')
export const requireTteJWKS = requireJWKS('tte-service')
export const requireSuperAdminJWKS = requireJWKS('all-services')

/**
 * Permission middleware yang menggunakan cache Redis
 * @param requiredPermission - Permission yang diperlukan
 * @param requiredService - Service yang diperlukan (optional, default dari token)
 */
export const requirePermission = (requiredPermission: string, requiredService?: string) => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            // Pastikan user sudah terautentikasi melalui JWKS middleware
            if (!req.jwksUser) {
                throw new AppError('User not authenticated', 401, ErrorCode.UNAUTHORIZED)
            }

            const userId = req.jwksUser.sub
            const targetService = requiredService || req.jwksUser.client_id

            // Cek apakah serviceAccess sudah ada di req.jwksUser dari middleware sebelumnya
            let userServiceAccess = req.jwksUser.serviceAccess || []

            // Jika belum ada, coba ambil dari cache Redis atau fetch dari auth-service
            if (!userServiceAccess || userServiceAccess.length === 0) {
                logger.debug('ServiceAccess not found in req.jwksUser, fetching from cache/API', { userId })

                try {
                    const tokenType = req.jwksUser.typ === 'client' ? 'client' : 'user'
                    const cacheKey =
                        tokenType === 'client' ? `client_service_access:${userId}` : `user_service_access:${userId}`

                    // Cek cache Redis terlebih dahulu
                    const cachedData = await redisClient.get(cacheKey)
                    if (cachedData) {
                        logger.debug('Retrieved user service access from cache for permission check', { userId })
                        userServiceAccess = JSON.parse(cachedData)
                    } else {
                        // Jika tidak ada di cache, fetch dari auth-service
                        logger.debug(
                            'Cache miss, fetching user service access from auth-service for permission check',
                            { userId },
                        )
                        const token = req.headers.authorization?.split(' ')[1]
                        userServiceAccess = await getUserServiceAccess(userId, token, tokenType, req.jwksUser.exp)
                    }

                    // Update req.jwksUser dengan data yang baru diambil
                    req.jwksUser.serviceAccess = userServiceAccess
                } catch (fetchError) {
                    logger.error('Failed to fetch user service access for permission check', {
                        userId,
                        error: fetchError instanceof Error ? fetchError.message : 'Unknown error',
                    })
                    throw new AppError('Failed to retrieve user permissions', 500, ErrorCode.INTERNAL_SERVER_ERROR)
                }
            }

            const serviceAccess = userServiceAccess?.find(
                (access) =>
                    access.serviceName === targetService ||
                    access.oauthClient?.clientId === targetService ||
                    access.serviceName === 'all-services',
            )

            if (!serviceAccess) {
                throw new AppError(
                    `Permission : Access denied: You do not have access to service ${targetService}`,
                    403,
                    ErrorCode.FORBIDDEN,
                )
            }

            // Check permission
            const hasPermission = serviceAccess.permissions.includes(requiredPermission)

            if (!hasPermission) {
                throw new AppError(
                    `Access denied: You do not have permission '${ENV.NODE_ENV === 'development' ? requiredPermission : null}' for service '${targetService}'`,
                    403,
                    ErrorCode.FORBIDDEN,
                )
            }

            // Attach permission info to request for further use
            req.jwksUser.currentServiceAccess = serviceAccess

            next()
        } catch (error) {
            logger.error('Permission middleware error', {
                userId: req.jwksUser?.sub,
                requiredPermission,
                requiredService,
                error: error instanceof Error ? error.message : 'Unknown error',
            })

            if (error instanceof AppError) {
                return next(error)
            }

            next(new AppError('Permission check failed', 500, ErrorCode.INTERNAL_SERVER_ERROR))
        }
    }
}

/**
 * Role middleware yang menggunakan cache Redis
 * @param requiredRole - Role yang diperlukan
 * @param requiredService - Service yang diperlukan (optional, default dari token)
 */
export const requireRole = (requiredRole: string, requiredService?: string) => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            // Pastikan user sudah terautentikasi melalui JWKS middleware
            if (!req.jwksUser) {
                throw new AppError('User not authenticated', 401, ErrorCode.UNAUTHORIZED)
            }

            const userId = req.jwksUser.sub
            const targetService = requiredService || req.jwksUser.client_id

            // Coba ambil dari cache dulu
            const tokenType = req.jwksUser.typ === 'client' ? 'client' : 'user'
            const cacheKey =
                tokenType === 'client' ? `client_service_access:${userId}` : `user_service_access:${userId}`
            let userServiceAccess: UserServiceAccess[] = []

            try {
                const cached = await redisClient.get(cacheKey)
                if (cached) {
                    userServiceAccess = JSON.parse(cached)
                    logger.debug('Role check using cached data', {
                        userId,
                        requiredRole,
                        targetService,
                    })
                } else {
                    // Jika tidak ada di cache, fetch dari auth-service
                    const token = req.headers.authorization?.split(' ')[1]
                    userServiceAccess = await getUserServiceAccess(userId, token, tokenType, req.jwksUser.exp)
                    logger.debug('Role check fetched fresh data', {
                        userId,
                        requiredRole,
                        targetService,
                    })
                }
            } catch (cacheError) {
                logger.warn('Cache error, fetching fresh data', {
                    userId,
                    error: cacheError instanceof Error ? cacheError.message : 'Unknown error',
                })
                const token = req.headers.authorization?.split(' ')[1]
                userServiceAccess = await getUserServiceAccess(userId, token, tokenType, req.jwksUser.exp)
            }

            // Cari service yang sesuai
            const serviceAccess = userServiceAccess.find(
                (access) =>
                    access.serviceName === targetService ||
                    access.oauthClient?.clientId === targetService ||
                    access.serviceName === 'all-services',
            )

            if (!serviceAccess) {
                throw new AppError(
                    `Access denied: You do not have access to service ${targetService}`,
                    403,
                    ErrorCode.FORBIDDEN,
                )
            }

            // Check role
            const hasRole = serviceAccess.roles.includes(requiredRole)

            logger.info('Role validation', {
                userId,
                requiredRole,
                targetService,
                hasRole,
                userRoles: serviceAccess.roles,
                userPermissions: serviceAccess.permissions,
            })

            if (!hasRole) {
                throw new AppError(
                    `Access denied: You do not have role '${requiredRole}' for service '${targetService}'`,
                    403,
                    ErrorCode.FORBIDDEN,
                )
            }

            // Attach role info to request for further use
            req.jwksUser.currentServiceAccess = serviceAccess

            next()
        } catch (error) {
            logger.error('Role middleware error', {
                userId: req.jwksUser?.sub,
                requiredRole,
                error: error instanceof Error ? error.message : 'Unknown error',
            })

            if (error instanceof AppError) {
                return next(error)
            }

            next(new AppError('Role check failed', 500, ErrorCode.INTERNAL_SERVER_ERROR))
        }
    }
}
