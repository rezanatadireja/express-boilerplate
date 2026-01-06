import axios from 'axios'
import { ENV } from '@/config/env'
import { logger } from '@/config/logger'
import { redisClient } from '@/config/redis'

interface ServiceClient {
    clientId: string
    clientSecret: string
    serviceName: string
}

interface TokenResponse {
    accessToken: string
    tokenType: string
    expiresIn: number
    scope: string
}

class AuthClientService {
    private readonly CLIENT_CACHE_TTL = 5 * 60 // 5 minutes in seconds
    private readonly TOKEN_CACHE_TTL = 50 * 60 // 50 minutes in seconds
    private readonly CACHE_PREFIX = 'simuci_client:' // Change Util to UtilService

    /**
     * Get client credentials for current service
     */
    async getServiceClient(): Promise<ServiceClient> {
        const serviceName = 'simuci-service'
        const cacheKey = `${this.CACHE_PREFIX}client:${serviceName}`

        try {
            // Check cache first
            const cached = await redisClient.get(cacheKey)
            if (cached) {
                const client: ServiceClient = JSON.parse(cached)
                logger.debug('Using cached service client from Redis', { serviceName })
                return client
            }

            // Use environment variables instead of fetching from auth-service
            const client: ServiceClient = {
                clientId: ENV.OAUTH_CLIENT_ID,
                clientSecret: ENV.OAUTH_CLIENT_SECRET,
                serviceName: serviceName,
            }

            // Cache the result in Redis
            await redisClient.setEx(cacheKey, this.CLIENT_CACHE_TTL, JSON.stringify(client))

            logger.info('Service client retrieved from environment and cached in Redis', {
                serviceName,
                clientId: client.clientId,
                ttl: this.CLIENT_CACHE_TTL,
            })

            return client
        } catch (error) {
            logger.error('Failed to get service client', {
                error: error instanceof Error ? error.message : 'Unknown error',
                serviceName,
            })
            throw new Error(`Unable to retrieve service client credentials: ${error}`)
        }
    }

    /**
     * Get service token using dynamic client credentials
     */
    async getServiceToken(): Promise<string> {
        const cacheKey = `${this.CACHE_PREFIX}token:service`

        try {
            // Check token cache first
            const cachedToken = await redisClient.get(cacheKey)
            if (cachedToken) {
                const tokenData = JSON.parse(cachedToken)
                logger.debug('Using cached service token from Redis')
                return tokenData.token
            }

            const client = await this.getServiceClient()
            logger.info('Requesting new service token', { clientId: client.clientId })

            const formData = new URLSearchParams()
            formData.set('grantType', 'client_credentials')
            formData.set('clientId', client.clientId)
            formData.set('clientSecret', client.clientSecret)
            formData.set('scope', 'service-access')

            const response = await axios.post<TokenResponse>(
                `${ENV.AUTH_SERVICE_URL}/api/oauth/token`,
                formData.toString(),
                {
                    timeout: 10000,
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'User-Agent': 'simuci-service/1.0',
                    },
                },
            )

            if (!response.data.accessToken) {
                throw new Error('Failed to get service token: No access token in response')
            }

            const token = response.data.accessToken
            const expiresIn = response.data.expiresIn || 3600 // Default 1 hour

            // Cache token in Redis (expire 10 minutes before actual expiry for safety)
            const cacheTTL = Math.max(expiresIn - 600, 300) // Minimum 5 minutes cache
            const tokenData = {
                token,
                expiresIn,
                cachedAt: Date.now(),
            }

            await redisClient.setEx(cacheKey, cacheTTL, JSON.stringify(tokenData))

            logger.info('Successfully fetched service token', {
                token,
                expiresIn,
                cacheTTL,
            })
            return token
        } catch (error) {
            logger.error('Failed to get service token', {
                error: error instanceof Error ? error.message : 'Unknown error',
            })
            throw error
        }
    }

    /**
     * Clear all caches (useful for testing or when credentials change)
     */
    async clearCache(): Promise<void> {
        try {
            const pattern = `${this.CACHE_PREFIX}*`
            const keys = await redisClient.keys(pattern)

            if (keys.length > 0) {
                await redisClient.del(keys)
                logger.info('Auth client cache cleared from Redis', {
                    keysCleared: keys.length,
                    keys,
                })
            } else {
                logger.info('No auth client cache keys found to clear')
            }
        } catch (error) {
            logger.error('Failed to clear auth client cache', {
                error: error instanceof Error ? error.message : 'Unknown error',
            })
        }
    }

    /**
     * Get cache status for monitoring
     */
    async getCacheStatus() {
        try {
            const pattern = `${this.CACHE_PREFIX}*`
            const keys = await redisClient.keys(pattern)

            const cacheInfo = []
            for (const key of keys) {
                const ttl = await redisClient.ttl(key)
                const type = key.includes('client:') ? 'client' : 'token'
                cacheInfo.push({
                    key,
                    type,
                    ttl: ttl > 0 ? ttl : 'no expiry',
                })
            }

            return {
                totalKeys: keys.length,
                cachePrefix: this.CACHE_PREFIX,
                keys: cacheInfo,
            }
        } catch (error) {
            logger.error('Failed to get cache status', {
                error: error instanceof Error ? error.message : 'Unknown error',
            })
            return {
                totalKeys: 0,
                cachePrefix: this.CACHE_PREFIX,
                keys: [],
                error: error instanceof Error ? error.message : 'Unknown error',
            }
        }
    }

    /**
     * Check Redis connection health
     */
    async healthCheck(): Promise<{ status: string; connected: boolean }> {
        try {
            await redisClient.ping()
            return {
                status: 'healthy',
                connected: true,
            }
        } catch (error) {
            logger.error('Failed to check Redis connection health', {
                error: error instanceof Error ? error.message : 'Unknown error',
            })
            return {
                status: 'unhealthy',
                connected: false,
            }
        }
    }
}

export const authClientService = new AuthClientService()
