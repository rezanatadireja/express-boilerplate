import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { AppError } from '@/utils/appError'
import { ErrorCode } from '@/utils/errorCodes'
import { logger } from '@/config/logger'
import { ENV } from '@/config/env'
import { PrismaClient } from '@prisma/client'
import NodeCache from 'node-cache'

// Cache untuk user permissions (5 menit)
const permissionCache = new NodeCache({ stdTTL: 300 })

const prisma = new PrismaClient()

interface JwtPayload {
    userId: string
    roles: string
}

declare global {
    namespace Express {
        interface Request {
            user: JwtPayload
        }
    }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
    try {
        const token = req.headers.authorization?.split(' ')[1]
        if (!token) {
            throw new AppError('No token provided', 401, ErrorCode.UNAUTHORIZED)
        }
        try {
            const decoded = jwt.verify(token, ENV.JWT_SECRET) as JwtPayload
            req.user = decoded
            // logger.info('log auth :' + req.user.roles)
            // logger.info('log auth :' + req.user.userId)
            next()
        } catch (error) {
            logger.warn({
                message: 'Invalid token',
                context: 'AuthMiddleware.requireAuth',
                error: error instanceof Error ? error.message : 'Unknown error',
            })
            throw new AppError('Unauthorized - Invalid token', 401, ErrorCode.INVALID_TOKEN)
        }
    } catch (error) {
        next(error)
    }
}

export const requireRole = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            if (!req.user?.roles || !roles.includes(req.user.roles)) {
                logger.warn({
                    message: 'Insufficient permissions',
                    context: 'AuthMiddleware.requireRole',
                    requiredRoles: roles,
                    userRole: req.user?.roles,
                    userId: req.user?.userId,
                })
                throw new AppError('Forbidden - Insufficient permissions', 403, ErrorCode.FORBIDDEN)
            }
            next()
        } catch (error) {
            next(error)
        }
    }
}

/**
 * Middleware untuk validasi permission berdasarkan guard web
 * @param guardWeb - Guard web permission yang diperlukan (contoh: 'user.create', 'product.read')
 * @returns Middleware function
 */

// Modifikasi requirePermission untuk menggunakan cache
export const requirePermission = (guardWeb: string) => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            if (!req.user?.userId) {
                throw new AppError('User not authenticated', 401, ErrorCode.UNAUTHORIZED)
            }

            const cacheKey = `user_permissions_${req.user.userId}`
            let userPermissions = permissionCache.get<string[]>(cacheKey)

            if (!userPermissions) {
                // Get user permissions from database
                const user = await prisma.user.findUnique({
                    where: { id: req.user.userId },
                    include: {
                        roles: {
                            include: {
                                role: {
                                    include: {
                                        permissions: {
                                            include: {
                                                permission: true,
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                })

                if (!user) {
                    throw new AppError('User not found', 404, ErrorCode.UNAUTHORIZED)
                }

                // Extract all permissions
                userPermissions = user.roles.flatMap((userRole) =>
                    userRole.role.permissions.map((rolePermission) => rolePermission.permission.guardWeb),
                )

                // Cache the permissions
                permissionCache.set(cacheKey, userPermissions)
            }

            if (!userPermissions.includes(guardWeb)) {
                logger.warn({
                    message: 'Insufficient permissions',
                    context: 'AuthMiddleware.requirePermission',
                    requiredPermission: guardWeb,
                    userId: req.user.userId,
                })

                throw new AppError(
                    `Forbidden - Permission '${guardWeb}' required`,
                    403,
                    ErrorCode.INSUFFICIENT_PERMISSIONS,
                )
            }

            next()
        } catch (error) {
            next(error)
        }
    }
}

/**
 * Middleware untuk validasi multiple permissions (user harus memiliki salah satu)
 * @param guardWebs - Array guard web permissions
 * @returns Middleware function
 */
export const requireAnyPermission = (guardWebs: string[]) => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            if (!req.user?.userId) {
                throw new AppError('User not authenticated', 401, ErrorCode.UNAUTHORIZED)
            }

            const user = await prisma.user.findUnique({
                where: { id: req.user.userId },
                include: {
                    roles: {
                        include: {
                            role: {
                                include: {
                                    permissions: {
                                        include: {
                                            permission: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            })

            if (!user) {
                throw new AppError('User not found', 404, ErrorCode.UNAUTHORIZED)
            }

            const hasAnyPermission = user.roles.some((userRole) =>
                userRole.role.permissions.some((rolePermission) =>
                    guardWebs.includes(rolePermission.permission.guardWeb),
                ),
            )

            if (!hasAnyPermission) {
                logger.warn({
                    message: 'Insufficient permissions',
                    context: 'AuthMiddleware.requireAnyPermission',
                    requiredPermissions: guardWebs,
                    userId: req.user.userId,
                })

                throw new AppError(
                    `Forbidden - One of these permissions required: ${guardWebs.join(', ')}`,
                    403,
                    ErrorCode.INSUFFICIENT_PERMISSIONS,
                )
            }

            next()
        } catch (error) {
            next(error)
        }
    }
}
