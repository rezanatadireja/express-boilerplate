import { createClient } from 'redis'
import { ENV } from '@/config/env'
import { logger } from './logger'

const redisClient = createClient({
    socket: {
        host: ENV.REDIS_HOST,
        port: ENV.REDIS_PORT,
    },
    password: ENV.REDIS_PASSWORD,
    database: ENV.REDIS_DB || 10,
})

redisClient.on('error', (err) => {
    logger.warn('Redis Client Error:', err)
})

redisClient.on('connect', () => {
    logger.info('Redis Client Connected')
})

redisClient.on('ready', () => {
    logger.info('Redis Client Ready')
})

redisClient.on('end', () => {
    logger.info('Redis Client Disconnected')
})

// Connect to Redis
const connectRedis = async () => {
    try {
        if (!redisClient.isOpen) {
            await redisClient.connect()
        }
    } catch (error) {
        logger.error('Failed to connect to Redis:', error)
    }
}

// Graceful shutdown
const handleShutdown = async () => {
    logger.info('Shutting down Redis connection')
    if (redisClient.isOpen) {
        await redisClient.quit()
    }
}

process.on('SIGTERM', handleShutdown)
process.on('SIGINT', handleShutdown)

// Initialize connection
connectRedis()

export { redisClient, connectRedis }
export default redisClient
