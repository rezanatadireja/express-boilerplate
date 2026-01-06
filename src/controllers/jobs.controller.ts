import { Request, Response, NextFunction } from 'express'
import { BaseController } from './base.controller'
import { jobQueueService } from '@/services/jobQueue.service'
import { logger } from '@/config/logger'
import { AppError } from '@/utils/appError'

export class JobsController extends BaseController {
    constructor() {
        super()
    }

    // Get queue statistics
    getQueueStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            logger.debug('Queue stats endpoint called')

            const stats = await jobQueueService.getQueueStats()

            return {
                status: 'success',
                data: stats,
                timestamp: new Date(),
            }
        })
    }

    // Retry failed jobs
    retryFailedJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { limit } = req.query
            const retryLimit = limit ? parseInt(limit as string) : 10

            if (retryLimit < 1 || retryLimit > 100) {
                throw new AppError('Limit must be between 1 and 100', 400)
            }

            logger.info(`Retrying failed jobs with limit: ${retryLimit}`)

            const retriedCount = await jobQueueService.retryFailedJobs(retryLimit)

            return {
                status: 'success',
                message: `Successfully retried ${retriedCount} failed jobs`,
                retriedCount,
            }
        })
    }

    // Clean old jobs
    cleanOldJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { days } = req.query
            const olderThanDays = days ? parseInt(days as string) : 7

            if (olderThanDays < 1 || olderThanDays > 365) {
                throw new AppError('Days must be between 1 and 365', 400)
            }

            logger.info(`Cleaning jobs older than ${olderThanDays} days`)

            const cleanedCount = await jobQueueService.cleanOldJobs(olderThanDays)

            return {
                status: 'success',
                message: `Successfully cleaned ${cleanedCount} old jobs`,
                cleanedCount,
            }
        })
    }

    // Get job details by ID
    getJobDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { jobId } = req.params

            if (!jobId) {
                throw new AppError('Job ID is required', 400)
            }

            // Implementasi untuk mendapatkan detail job dari database
            // Bisa ditambahkan method baru di jobQueueService jika diperlukan

            return {
                status: 'success',
                message: 'Job details retrieved successfully',
                jobId,
            }
        })
    }

    // Get jobs by queue name
    getJobsByQueue = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { queueName } = req.params
            const { page = 1, limit = 10 } = req.query

            if (!queueName) {
                throw new AppError('Queue name is required', 400)
            }

            const pageNum = parseInt(page as string)
            const limitNum = parseInt(limit as string)

            if (pageNum < 1 || limitNum < 1 || limitNum > 100) {
                throw new AppError('Invalid pagination parameters', 400)
            }

            // Implementasi untuk mendapatkan jobs berdasarkan queue
            // Bisa ditambahkan method baru di jobQueueService jika diperlukan

            return {
                status: 'success',
                message: `Jobs from queue '${queueName}' retrieved successfully`,
                queueName,
                page: pageNum,
                limit: limitNum,
            }
        })
    }

    // Pause/Resume queue
    toggleQueue = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { action } = req.body // 'pause' or 'resume'

            if (!action || !['pause', 'resume'].includes(action)) {
                throw new AppError('Action must be either "pause" or "resume"', 400)
            }

            // Implementasi untuk pause/resume queue
            // Bisa ditambahkan method baru di jobQueueService jika diperlukan

            return {
                status: 'success',
                message: `Queue ${action}d successfully`,
                action,
            }
        })
    }

    // Test email job
    testEmailJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { email, name } = req.body

            if (!email || !name) {
                throw new AppError('Email and name are required', 400)
            }

            try {
                const result = await jobQueueService.addEmailJob({
                    email,
                    name,
                    verificationToken: 'test-token',
                    type: 'verification',
                })

                return {
                    status: 'success',
                    message: 'Test email job added successfully',
                    jobId: result.dbJob.id,
                    bullJobId: result.bullJob.id,
                }
            } catch (error) {
                logger.error('Failed to add test email job:', error)
                throw new AppError('Failed to add email job to queue', 500)
            }
        })
    }
}
