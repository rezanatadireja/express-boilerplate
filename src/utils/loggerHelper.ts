import { logger } from '@/config/logger'

// * Interface untuk metadata logging
interface LogMetadata {
    userId?: string
    requestId?: string
    method?: string
    url?: string
    responseTime?: number
    error?: Error | string
    data?: any
    [key: string]: any
}

// * Helper class untuk logging yang konsisten
export class LoggerHelper {
    private static formatMessage(message: string, metadata?: LogMetadata): string {
        if (!metadata) return message
        
        const parts: string[] = []
        
        if (metadata.method && metadata.url) {
            parts.push(`${metadata.method} ${metadata.url}`)
        }
        
        if (metadata.responseTime) {
            parts.push(`${metadata.responseTime}ms`)
        }
        
        if (metadata.userId) {
            parts.push(`User: ${metadata.userId}`)
        }
        
        const prefix = parts.length > 0 ? `[${parts.join(' | ')}]` : ''
        return prefix ? `${prefix} ${message}` : message
    }

    // ! Logging untuk error kritis
    static error(message: string, metadata?: LogMetadata): void {
        const formattedMessage = this.formatMessage(message, metadata)
        
        if (metadata?.error) {
            logger.error(formattedMessage, {
                error: metadata.error instanceof Error ? metadata.error.message : metadata.error,
                stack: metadata.error instanceof Error ? metadata.error.stack : undefined,
                ...metadata
            })
        } else {
            logger.error(formattedMessage, metadata)
        }
    }

    // ? Logging untuk peringatan
    static warn(message: string, metadata?: LogMetadata): void {
        const formattedMessage = this.formatMessage(message, metadata)
        logger.warn(formattedMessage, metadata)
    }

    // * Logging untuk informasi penting
    static info(message: string, metadata?: LogMetadata): void {
        const formattedMessage = this.formatMessage(message, metadata)
        logger.info(formattedMessage, metadata)
    }

    // TODO: Logging untuk debugging (hanya di development)
    static debug(message: string, metadata?: LogMetadata): void {
        const formattedMessage = this.formatMessage(message, metadata)
        logger.debug(formattedMessage, metadata)
    }

    // * Helper khusus untuk operasi database
    static database = {
        success: (operation: string, metadata?: LogMetadata) => {
            LoggerHelper.info(`Database operation successful: ${operation}`, metadata)
        },
        error: (operation: string, error: Error, metadata?: LogMetadata) => {
            LoggerHelper.error(`Database operation failed: ${operation}`, {
                ...metadata,
                error
            })
        }
    }

    // * Helper khusus untuk API requests
    static api = {
        request: (method: string, url: string, metadata?: LogMetadata) => {
            LoggerHelper.info(`API Request`, {
                method,
                url,
                ...metadata
            })
        },
        response: (method: string, url: string, statusCode: number, responseTime: number, metadata?: LogMetadata) => {
            const level = statusCode >= 400 ? 'error' : statusCode >= 300 ? 'warn' : 'info'
            const message = `API Response [${statusCode}]`
            
            LoggerHelper[level](message, {
                method,
                url,
                responseTime,
                statusCode,
                ...metadata
            })
        }
    }

    // * Helper khusus untuk authentication
    static auth = {
        login: (userId: string, metadata?: LogMetadata) => {
            LoggerHelper.info('User login successful', {
                userId,
                ...metadata
            })
        },
        loginFailed: (email: string, reason: string, metadata?: LogMetadata) => {
            LoggerHelper.warn('User login failed', {
                email,
                reason,
                ...metadata
            })
        },
        logout: (userId: string, metadata?: LogMetadata) => {
            LoggerHelper.info('User logout', {
                userId,
                ...metadata
            })
        },
        tokenRefresh: (userId: string, metadata?: LogMetadata) => {
            LoggerHelper.debug('Token refresh', {
                userId,
                ...metadata
            })
        }
    }

    // * Helper khusus untuk notifications
    static notification = {
        sent: (userId: string, type: string, metadata?: LogMetadata) => {
            LoggerHelper.info(`Notification sent: ${type}`, {
                userId,
                type,
                ...metadata
            })
        },
        failed: (userId: string, type: string, error: Error, metadata?: LogMetadata) => {
            LoggerHelper.error(`Notification failed: ${type}`, {
                userId,
                type,
                error,
                ...metadata
            })
        },
        read: (userId: string, notificationId: string, metadata?: LogMetadata) => {
            LoggerHelper.info('Notification marked as read', {
                userId,
                notificationId,
                ...metadata
            })
        }
    }

    // * Helper khusus untuk job queue
    static job = {
        started: (jobId: string, jobType: string, metadata?: LogMetadata) => {
            LoggerHelper.info(`Job started: ${jobType}`, {
                jobId,
                jobType,
                ...metadata
            })
        },
        completed: (jobId: string, jobType: string, duration: number, metadata?: LogMetadata) => {
            LoggerHelper.info(`Job completed: ${jobType}`, {
                jobId,
                jobType,
                duration,
                ...metadata
            })
        },
        failed: (jobId: string, jobType: string, error: Error, metadata?: LogMetadata) => {
            LoggerHelper.error(`Job failed: ${jobType}`, {
                jobId,
                jobType,
                error,
                ...metadata
            })
        }
    }
}

// * Export default untuk kemudahan penggunaan
export default LoggerHelper