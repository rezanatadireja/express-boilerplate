import prisma from '@/config/database'
import { logger } from '@/config/logger'

export interface NotificationFilter {
    userId: string
    isRead?: boolean
    type?: string
    page?: number
    limit?: number
}

export class NotificationService {
    // Get user notifications with pagination
    async getUserNotifications(filter: NotificationFilter) {
        try {
            const {
                userId,
                isRead,
                type,
                page = 1,
                limit = 20
            } = filter

            const skip = (page - 1) * limit

            const where: any = {
                user_id: userId
            }

            if (isRead !== undefined) {
                where.is_read = isRead
            }

            if (type) {
                where.type = type
            }

            const [notifications, total] = await Promise.all([
                prisma.notifications.findMany({
                    where,
                    orderBy: { created_at: 'desc' },
                    skip,
                    take: limit,
                    select: {
                        id: true,
                        title: true,
                        body: true,
                        type: true,
                        icon: true,
                        badge: true,
                        data: true,
                        actions: true,
                        is_read: true,
                        read_at: true,
                        is_sent: true,
                        sent_at: true,
                        delivery_status: true,
                        created_at: true
                    }
                }),
                prisma.notifications.count({ where })
            ])

            return {
                notifications,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            }
        } catch (error) {
            logger.error('Error getting user notifications:', error)
            throw error
        }
    }

    // Mark notification as read
    async markAsRead(notificationId: string, userId: string) {
        try {
            const notification = await prisma.notifications.update({
                where: {
                    id: notificationId,
                    user_id: userId
                },
                data: {
                    is_read: true,
                    read_at: new Date()
                }
            })

            logger.info(`Notification ${notificationId} marked as read for user ${userId}`)
            return notification
        } catch (error) {
            logger.error('Error marking notification as read:', error)
            throw error
        }
    }

    // Mark notification as unread
    async markAsUnread(notificationId: string, userId: string) {
        try {
            const notification = await prisma.notifications.update({
                where: {
                    id: notificationId,
                    user_id: userId
                },
                data: {
                    is_read: false,
                    read_at: null
                }
            })

            logger.info(`Notification ${notificationId} marked as unread for user ${userId}`)
            return notification
        } catch (error) {
            logger.error('Error marking notification as unread:', error)
            throw error
        }
    }

    // Mark all notifications as read
    async markAllAsRead(userId: string) {
        try {
            const result = await prisma.notifications.updateMany({
                where: {
                    user_id: userId,
                    is_read: false
                },
                data: {
                    is_read: true,
                    read_at: new Date()
                }
            })

            logger.info(`${result.count} notifications marked as read for user ${userId}`)
            return result
        } catch (error) {
            logger.error('Error marking all notifications as read:', error)
            throw error
        }
    }

    // Delete notification
    async deleteNotification(notificationId: string, userId: string) {
        try {
            const notification = await prisma.notifications.delete({
                where: {
                    id: notificationId,
                    user_id: userId
                }
            })

            logger.info(`Notification ${notificationId} deleted for user ${userId}`)
            return notification
        } catch (error) {
            logger.error('Error deleting notification:', error)
            throw error
        }
    }

    // Delete multiple notifications
    async deleteNotifications(notificationIds: string[], userId: string) {
        try {
            const result = await prisma.notifications.deleteMany({
                where: {
                    id: { in: notificationIds },
                    user_id: userId
                }
            })

            logger.info(`${result.count} notifications deleted for user ${userId}`)
            return result
        } catch (error) {
            logger.error('Error deleting notifications:', error)
            throw error
        }
    }

    // Get notification counts
    async getNotificationCounts(userId: string) {
        try {
            const [total, unread, byType] = await Promise.all([
                prisma.notifications.count({
                    where: { user_id: userId }
                }),
                prisma.notifications.count({
                    where: {
                        user_id: userId,
                        is_read: false
                    }
                }),
                prisma.notifications.groupBy({
                    by: ['type'],
                    where: { user_id: userId },
                    _count: {
                        id: true
                    }
                })
            ])

            return {
                total,
                unread,
                read: total - unread,
                byType: byType.reduce((acc, item) => {
                    acc[item.type] = item._count.id
                    return acc
                }, {} as Record<string, number>)
            }
        } catch (error) {
            logger.error('Error getting notification counts:', error)
            throw error
        }
    }

    // Clean old notifications (older than specified days)
    async cleanOldNotifications(olderThanDays: number = 30) {
        try {
            const cutoffDate = new Date()
            cutoffDate.setDate(cutoffDate.getDate() - olderThanDays)

            const result = await prisma.notifications.deleteMany({
                where: {
                    created_at: {
                        lt: cutoffDate
                    },
                    is_read: true // Only delete read notifications
                }
            })

            logger.info(`Cleaned ${result.count} old notifications`)
            return result.count
        } catch (error) {
            logger.error('Error cleaning old notifications:', error)
            throw error
        }
    }
}

export const notificationService = new NotificationService()