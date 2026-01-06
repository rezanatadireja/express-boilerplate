import { Request, Response, NextFunction } from 'express'
import { BaseController } from './base.controller'
import { notificationService } from '@/services/notification.service'

export class NotificationController extends BaseController {
    // Get user notifications
    getNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId
            const page = req.query.page ? Number(req.query.page) : 1
            const limit = req.query.limit ? Number(req.query.limit) : 20
            const isRead = req.query.isRead !== undefined ? req.query.isRead === 'true' : undefined
            const type = req.query.type ? String(req.query.type) : undefined

            if (!userId) {
                throw new Error('User not authenticated')
            }

            return await notificationService.getUserNotifications({
                userId,
                page,
                limit,
                isRead,
                type,
            })
        })
    }

    // Get notification counts
    getCounts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId

            if (!userId) {
                throw new Error('User not authenticated')
            }

            return await notificationService.getNotificationCounts(userId)
        })
    }

    // Mark notification as read
    markAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId
            const { id } = req.params

            if (!userId) {
                throw new Error('User not authenticated')
            }

            return await notificationService.markAsRead(id, userId)
        })
    }

    // Mark notification as unread
    markAsUnread = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId
            const { id } = req.params

            if (!userId) {
                throw new Error('User not authenticated')
            }

            return await notificationService.markAsUnread(id, userId)
        })
    }

    // Mark all notifications as read
    markAllAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId

            if (!userId) {
                throw new Error('User not authenticated')
            }

            return await notificationService.markAllAsRead(userId)
        })
    }

    // Delete notification
    deleteNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId
            const { id } = req.params

            if (!userId) {
                throw new Error('User not authenticated')
            }

            return await notificationService.deleteNotification(id, userId)
        })
    }

    // Delete multiple notifications
    deleteNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId
            const { ids } = req.body

            if (!userId) {
                throw new Error('User not authenticated')
            }

            if (!Array.isArray(ids)) {
                throw new Error('IDs must be an array')
            }

            return await notificationService.deleteNotifications(ids, userId)
        })
    }
}
