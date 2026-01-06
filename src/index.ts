import app from '@/app'
import { ENV } from '@/config/env'
import { logger } from '@/config/logger'
import prisma from '@/config/database'
import { WebSocketService } from '@/services/websocket.service'
import { jobQueueService } from '@/services/jobQueue.service' // Tambahkan import

// Initialize job queue service
const initializeServices = async () => {
    try {
        // Test Redis connection
        const stats = await jobQueueService.getQueueStats()
        logger.info('Job queue service initialized successfully', { stats })
    } catch (error) {
        logger.error('Failed to initialize job queue service:', error)
        logger.warn('Email jobs will not be processed until Redis is available')
    }
}

const server = app.listen(ENV.PORT, async () => {
    logger.info(`Server running on port ${ENV.PORT} in ${ENV.NODE_ENV} mode`)

    // Initialize services after server starts
    await initializeServices()
})

// Initialize WebSocket service
WebSocketService.getInstance(server)

// Graceful shutdown handler
// Add flag to prevent multiple shutdown attempts
let isShuttingDown = false

// Update graceful shutdown handler
const shutdown = async () => {
    if (isShuttingDown) {
        logger.warn('Shutdown already in progress, ignoring signal')
        return
    }

    isShuttingDown = true
    logger.info('Shutdown signal received')

    // Set shorter timeout for faster shutdown
    const forceShutdownTimeout = setTimeout(() => {
        logger.error('Force shutdown after 10 seconds')
        process.exit(1)
    }, 10000)

    try {
        // 1. Stop accepting new connections immediately
        server.close(async () => {
            logger.info('HTTP server stopped accepting new connections')
        })

        // 2. Close WebSocket connections with timeout
        const wsCleanupPromise = new Promise<void>((resolve) => {
            try {
                const wsService = WebSocketService.getInstance()
                // Use broadcast method if available, otherwise skip
                if (typeof wsService.broadcast === 'function') {
                    wsService.broadcast({ type: 'shutdown', data: { message: 'Server shutting down' } })
                }
                // Close all WebSocket connections
                if (typeof wsService.close === 'function') {
                    wsService
                        .close()
                        .then(() => resolve())
                        .catch(() => resolve())
                } else {
                    resolve()
                }
            } catch (error) {
                logger.warn('WebSocket cleanup error:', error)
                resolve()
            }
        })

        // 3. Close job queue with timeout
        const jobQueueCleanupPromise = Promise.race([
            jobQueueService.close(),
            new Promise<void>((resolve) => {
                setTimeout(() => {
                    logger.warn('Job queue cleanup timeout')
                    resolve()
                }, 3000)
            }),
        ])

        // 4. Close database with timeout
        const dbCleanupPromise = Promise.race([
            prisma.$disconnect(),
            new Promise<void>((resolve) => {
                setTimeout(() => {
                    logger.warn('Database cleanup timeout')
                    resolve()
                }, 3000)
            }),
        ])

        // Wait for all cleanup operations with timeout
        await Promise.all([wsCleanupPromise, jobQueueCleanupPromise, dbCleanupPromise])

        logger.info('All services closed successfully')
        clearTimeout(forceShutdownTimeout)
        process.exit(0)
    } catch (error) {
        logger.error('Error during shutdown:', error)
        clearTimeout(forceShutdownTimeout)
        process.exit(1)
    }
}

// Keep existing handlers
process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason)
    // Log the error but don't automatically shutdown to prevent loops
})

process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error)
    if (!isShuttingDown) {
        shutdown()
    }
})

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)

// Add SIGQUIT for immediate shutdown
process.on('SIGQUIT', () => {
    logger.info('SIGQUIT received, immediate shutdown')
    process.exit(0)
})

export default server
