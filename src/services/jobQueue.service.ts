import Bull from 'bull'
import { logger } from '@/config/logger'
import { EmailService } from './email.service'
import { WebPushService } from './webPush.service' // Add this import
import prisma from '@/config/database'
import { ENV } from '@/config/env'

export interface EmailJobData {
    email: string
    username: string
    verificationToken: string
    type: 'verification' | 'password-reset' | 'welcome'
    jobId?: string // ID job di database
}

export interface NotificationJobData {
    userId: string
    message: string
    type: 'push' | 'sms' | 'in-app'
    jobId?: string
}

export interface WebPushJobData {
    userId: string
    title: string
    body: string
    type: string
    icon?: string
    badge?: string
    data?: any
    actions?: Array<{
        action: string
        title: string
        icon?: string
    }>
    jobId?: string
    notificationId?: string // Add this
}

class JobQueueService {
    private emailQueue: Bull.Queue<EmailJobData>
    private emailService: EmailService
    private notificationQueue: Bull.Queue<NotificationJobData>
    private webPushQueue: Bull.Queue<WebPushJobData> // Add this
    private webPushService: WebPushService // Add this

    constructor() {
        const redisConfig = {
            host: ENV.REDIS_HOST || 'localhost',
            port: ENV.REDIS_PORT || 6379,
            password: ENV.REDIS_PASSWORD,
        }

        this.emailQueue = new Bull('email processing', {
            redis: redisConfig,
            defaultJobOptions: {
                removeOnComplete: 10,
                removeOnFail: 50,
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 2000,
                },
            },
        })

        this.notificationQueue = new Bull('notification processing', {
            redis: redisConfig,
            defaultJobOptions: {
                removeOnComplete: 10,
                removeOnFail: 50,
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 2000,
                },
            },
        })

        // Add web push queue
        this.webPushQueue = new Bull('web push processing', {
            redis: redisConfig,
            defaultJobOptions: {
                removeOnComplete: 10,
                removeOnFail: 50,
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 2000,
                },
            },
        })

        this.emailService = new EmailService()
        this.webPushService = new WebPushService() // Add this
        this.setupProcessors()
    }

    private setupProcessors() {
        this.webPushQueue.process('send-push', async (job) => {
            const { userId, title, body, type, icon, badge, data, actions, jobId, notificationId } = job.data

            try {
                // Update job status di database - mulai diproses
                if (jobId) {
                    await prisma.jobs.update({
                        where: { id: jobId },
                        data: {
                            reserved_at: new Date(),
                            attempts: { increment: 1 },
                        },
                    })
                }

                logger.info(`Processing web push job for user: ${userId}`)

                await this.webPushService.sendNotificationToUser(
                    userId,
                    {
                        title,
                        body,
                        type,
                        icon,
                        badge,
                        data,
                        actions,
                    },
                    notificationId,
                )

                // Hapus job dari database setelah berhasil
                if (jobId) {
                    await prisma.jobs.delete({
                        where: { id: jobId },
                    })
                }

                logger.info(`Web push job completed successfully for user: ${userId}`)
            } catch (error) {
                logger.error(`Web push job failed for user: ${userId}`, error)

                // Pindahkan ke failed_jobs jika sudah mencapai max attempts
                if (jobId && job.attemptsMade >= (job.opts.attempts || 3)) {
                    await this.moveToFailedJobs(jobId, job.data as any, error as Error)
                }

                throw error
            }
        })

        this.emailQueue.process('send-email', async (job) => {
            const { email, username, verificationToken, type, jobId } = job.data

            try {
                // Update job status di database - mulai diproses
                if (jobId) {
                    await prisma.jobs.update({
                        where: { id: jobId },
                        data: {
                            reserved_at: new Date(),
                            attempts: { increment: 1 },
                        },
                    })
                }

                logger.info(`Processing email job: ${type} for ${email}`)

                switch (type) {
                    case 'verification':
                        await this.emailService.sendVerificationEmail(email, username, verificationToken)
                        break
                    case 'password-reset':
                        await this.emailService.sendPasswordResetEmail(email, username, verificationToken)
                        break
                    case 'welcome':
                        // Implement welcome email if needed
                        break
                    default:
                        throw new Error(`Unknown email type: ${type}`)
                }

                // Hapus job dari database setelah berhasil
                if (jobId) {
                    await prisma.jobs.delete({
                        where: { id: jobId },
                    })
                }

                logger.info(`Email job completed successfully: ${type} for ${email}`)
            } catch (error) {
                logger.error(`Email job failed: ${type} for ${email}`, error)

                // Pindahkan ke failed_jobs jika sudah mencapai max attempts
                if (jobId && job.attemptsMade >= (job.opts.attempts || 3)) {
                    await this.moveToFailedJobs(jobId, job.data, error as Error)
                }

                throw error
            }
        })

        // Event listeners
        this.emailQueue.on('completed', (job) => {
            logger.info(`Job ${job.id} completed successfully`)
        })

        this.emailQueue.on('failed', async (job, err) => {
            logger.error(`Job ${job.id} failed:`, err)

            // Jika job sudah mencapai max attempts, pindahkan ke failed_jobs
            if (job.data.jobId && job.attemptsMade >= (job.opts.attempts || 3)) {
                await this.moveToFailedJobs(job.data.jobId, job.data, err)
            }
        })

        this.emailQueue.on('stalled', (job) => {
            logger.warn(`Job ${job.id} stalled`)
        })
    }

    // Pindahkan job yang gagal ke failed_jobs table
    private async moveToFailedJobs(jobId: string, payload: EmailJobData, error: Error) {
        try {
            // Ambil data job dari database
            const job = await prisma.jobs.findUnique({
                where: { id: jobId },
            })

            if (job) {
                // Simpan ke failed_jobs
                await prisma.failed_jobs.create({
                    data: {
                        queue: job.queue,
                        payload: job.payload as string,
                        exception: error.message || 'Unknown error',
                    },
                })

                // Hapus dari jobs
                await prisma.jobs.delete({
                    where: { id: jobId },
                })

                logger.info(`Job ${jobId} moved to failed_jobs`)
            }
        } catch (err) {
            logger.error('Error moving job to failed_jobs:', err)
        }
    }

    // Add email job to queue dan database
    async addEmailJob(data: EmailJobData, options?: Bull.JobOptions) {
        try {
            // Simpan job ke database terlebih dahulu
            const dbJob = await prisma.jobs.create({
                data: {
                    queue: 'email',
                    payload: JSON.stringify({
                        email: data.email,
                        username: data.username,
                        verificationToken: data.verificationToken,
                        type: data.type,
                    }),
                    available_at: options?.delay ? new Date(Date.now() + (options.delay || 0)) : new Date(),
                },
            })

            // Tambahkan jobId ke data
            const jobDataWithId = { ...data, jobId: dbJob.id }

            // Tambahkan ke Bull queue
            const bullJob = await this.emailQueue.add('send-email', jobDataWithId, {
                priority: data.type === 'verification' ? 1 : 5,
                delay: options?.delay || 0,
                ...options,
            })

            logger.info(`Email job added to queue and database: ${dbJob.id} for ${data.email}`)
            return { bullJob, dbJob }
        } catch (error) {
            logger.error('Error adding job to queue:', error)
            throw error
        }
    }

    // Get queue statistics dari database
    async getQueueStats() {
        const [pendingJobs, failedJobs, bullStats] = await Promise.all([
            prisma.jobs.count({
                where: {
                    reserved_at: null,
                },
            }),
            prisma.failed_jobs.count(),
            this.getBullQueueStats(),
        ])

        return {
            database: {
                pending: pendingJobs,
                failed: failedJobs,
            },
            bull: bullStats,
        }
    }

    private async getBullQueueStats() {
        const waiting = await this.emailQueue.getWaiting()
        const active = await this.emailQueue.getActive()
        const completed = await this.emailQueue.getCompleted()
        const failed = await this.emailQueue.getFailed()

        return {
            waiting: waiting.length,
            active: active.length,
            completed: completed.length,
            failed: failed.length,
        }
    }

    // Retry failed jobs
    async retryFailedJobs(limit: number = 10) {
        const failedJobs = await prisma.failed_jobs.findMany({
            take: limit,
            orderBy: { failed_at: 'asc' },
        })

        for (const failedJob of failedJobs) {
            try {
                // Re-add job to queue
                await this.addEmailJob(JSON.parse(failedJob.payload as string) as EmailJobData)

                // Remove from failed_jobs
                await prisma.failed_jobs.delete({
                    where: { id: failedJob.id },
                })

                logger.info(`Retried failed job: ${failedJob.id}`)
            } catch (error) {
                logger.error(`Error retrying failed job ${failedJob.id}:`, error)
            }
        }

        return failedJobs.length
    }

    // Clean old completed jobs
    async cleanOldJobs(olderThanDays: number = 7) {
        const cutoffDate = new Date()
        cutoffDate.setDate(cutoffDate.getDate() - olderThanDays)

        const deletedCount = await prisma.failed_jobs.deleteMany({
            where: {
                failed_at: {
                    lt: cutoffDate,
                },
            },
        })

        logger.info(`Cleaned ${deletedCount.count} old failed jobs`)
        return deletedCount.count
    }

    // Graceful shutdown
    async close() {
        try {
            // Close the queue with force option
            await this.emailQueue.close(true) // Force close
            logger.info('Job queue closed')
        } catch (error) {
            logger.warn('Error closing job queue:', error)
            // Don't throw error to prevent hanging
        }
    }

    async addGenericJob<T>(queueName: string, jobType: string, data: T, options?: Bull.JobOptions) {
        const queue = this.getQueue(queueName)
        if (!queue) {
            throw new Error(`Queue ${queueName} not found`)
        }

        const dbJob = await prisma.jobs.create({
            data: {
                queue: queueName,
                payload: JSON.stringify(data),
                available_at: options?.delay ? new Date(Date.now() + (options.delay || 0)) : new Date(),
            },
        })

        const jobDataWithId = { ...data, jobId: dbJob.id }

        const bullJob = await queue.add(jobType, jobDataWithId, options)

        return { bullJob, dbJob }
    }

    private getQueue(queueName: string): Bull.Queue | null {
        switch (queueName) {
            case 'email':
                return this.emailQueue
            case 'notification':
                return this.notificationQueue
            case 'web-push':
                return this.webPushQueue
            default:
                return null
        }
    }

    // Move addWebPushJob method inside the class
    async addWebPushJob(data: WebPushJobData, options?: Bull.JobOptions) {
        try {
            const notification = await this.webPushService.createNotification({
                userId: data.userId,
                title: data.title,
                body: data.body,
                type: data.type,
                icon: data.icon,
                badge: data.badge,
                data: data.data,
                actions: data.actions,
            })

            const dbJob = await prisma.jobs.create({
                data: {
                    queue: 'web-push',
                    payload: JSON.stringify({ ...data, notificationId: notification.id }),
                    available_at: options?.delay ? new Date(Date.now() + (options.delay || 0)) : new Date(),
                },
            })

            const jobDataWithId = { ...data, jobId: dbJob.id, notificationId: notification.id }

            const bullJob = await this.webPushQueue.add('send-push', jobDataWithId, {
                priority: 2,
                delay: options?.delay || 0,
                ...options,
            })

            logger.info(`Web push job added to queue and database: ${dbJob.id} for user ${data.userId}`)
            return { bullJob, dbJob, notification }
        } catch (error) {
            logger.error('Error adding web push job to queue:', error)
            throw error
        }
    }
}

export const jobQueueService = new JobQueueService()
