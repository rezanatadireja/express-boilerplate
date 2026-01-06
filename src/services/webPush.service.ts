import webpush from 'web-push'
import { ENV } from '@/config/env'
import { logger } from '@/config/logger'
import prisma from '@/config/database'

export interface PushSubscription {
    endpoint: string
    keys: {
        p256dh: string
        auth: string
    }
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
    notificationId?: string // ID notification di database
}

export class WebPushService {
    constructor() {
        // Setup VAPID keys
        webpush.setVapidDetails(
            ENV.VAPID_SUBJECT || 'mailto:admin@yourapp.com',
            ENV.VAPID_PUBLIC_KEY!,
            ENV.VAPID_PRIVATE_KEY!,
        )
    }

    // Generate VAPID keys (run once to generate keys)
    static generateVAPIDKeys() {
        return webpush.generateVAPIDKeys()
    }

    // Create notification in database
    async createNotification(data: {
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
    }) {
        try {
            const notification = await prisma.notifications.create({
                data: {
                    user_id: data.userId,
                    title: data.title,
                    body: data.body,
                    type: data.type,
                    icon: data.icon,
                    badge: data.badge,
                    data: data.data || {},
                    actions: data.actions || [],
                    delivery_status: 'pending',
                },
            })

            logger.info(`Notification created in database: ${notification.id} for user ${data.userId}`)
            return notification
        } catch (error) {
            logger.error('Error creating notification in database:', error)
            throw error
        }
    }

    // Send push notification to specific user
    async sendNotificationToUser(
        userId: string,
        payload: {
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
        },
        notificationId?: string,
    ) {
        try {
            // Create notification in database if not provided
            let dbNotification
            if (notificationId) {
                dbNotification = await prisma.notifications.findUnique({
                    where: { id: notificationId },
                })
            } else {
                dbNotification = await this.createNotification({
                    userId,
                    ...payload,
                })
            }

            if (!dbNotification) {
                throw new Error('Notification not found in database')
            }

            // Get user's push subscriptions
            const subscriptions = await prisma.push_subscriptions.findMany({
                where: {
                    user_id: userId,
                    is_active: true,
                },
            })

            if (subscriptions.length === 0) {
                logger.warn(`No active push subscriptions found for user ${userId}`)

                // Update notification status
                await prisma.notifications.update({
                    where: { id: dbNotification.id },
                    data: {
                        delivery_status: 'failed',
                        error_message: 'No active push subscriptions',
                    },
                })

                return { success: false, message: 'No active subscriptions', notificationId: dbNotification.id }
            }

            const notificationPayload = JSON.stringify({
                title: payload.title,
                body: payload.body,
                icon: payload.icon || '/icon-192x192.png',
                badge: payload.badge || '/badge-72x72.png',
                data: {
                    ...payload.data,
                    notificationId: dbNotification.id, // Include notification ID
                },
                actions: payload.actions || [],
            })

            const results = await Promise.allSettled(
                subscriptions.map(async (sub) => {
                    try {
                        const subscription: PushSubscription = {
                            endpoint: sub.endpoint,
                            keys: {
                                p256dh: sub.p256dh_key,
                                auth: sub.auth_key,
                            },
                        }

                        await webpush.sendNotification(subscription, notificationPayload)

                        // Update last_used timestamp
                        await prisma.push_subscriptions.update({
                            where: { id: sub.id },
                            data: { last_used: new Date() },
                        })

                        return { success: true, subscriptionId: sub.id }
                    } catch (error: any) {
                        logger.error(`Failed to send push notification to subscription ${sub.id}:`, error)

                        // If subscription is invalid, mark as inactive
                        if (error.statusCode === 410 || error.statusCode === 404) {
                            await prisma.push_subscriptions.update({
                                where: { id: sub.id },
                                data: { is_active: false },
                            })
                        }

                        return { success: false, subscriptionId: sub.id, error: error.message }
                    }
                }),
            )

            const successful = results.filter((r) => r.status === 'fulfilled' && r.value.success).length
            const failed = results.length - successful

            // Update notification status in database
            const deliveryStatus = successful > 0 ? 'sent' : 'failed'
            const errorMessage = failed > 0 ? `${failed} subscriptions failed` : null

            await prisma.notifications.update({
                where: { id: dbNotification.id },
                data: {
                    is_sent: successful > 0,
                    sent_at: successful > 0 ? new Date() : null,
                    delivery_status: deliveryStatus,
                    error_message: errorMessage,
                },
            })

            logger.info(`Push notification sent: ${successful} successful, ${failed} failed for user ${userId}`)

            return {
                success: successful > 0,
                totalSent: successful,
                totalFailed: failed,
                notificationId: dbNotification.id,
                results,
            }
        } catch (error) {
            logger.error('Error sending push notification:', error)
            throw error
        }
    }

    // Save user's push subscription
    async saveSubscription(userId: string, subscription: PushSubscription, userAgent?: string) {
        try {
            // Check if subscription already exists
            const existing = await prisma.push_subscriptions.findFirst({
                where: {
                    user_id: userId,
                    endpoint: subscription.endpoint,
                },
            })

            if (existing) {
                // Update existing subscription
                return await prisma.push_subscriptions.update({
                    where: { id: existing.id },
                    data: {
                        p256dh_key: subscription.keys.p256dh,
                        auth_key: subscription.keys.auth,
                        user_agent: userAgent,
                        is_active: true,
                        updated_at: new Date(),
                    },
                })
            } else {
                // Create new subscription
                return await prisma.push_subscriptions.create({
                    data: {
                        user_id: userId,
                        endpoint: subscription.endpoint,
                        p256dh_key: subscription.keys.p256dh,
                        auth_key: subscription.keys.auth,
                        user_agent: userAgent,
                        is_active: true,
                    },
                })
            }
        } catch (error) {
            logger.error('Error saving push subscription:', error)
            throw error
        }
    }

    // Remove user's push subscription
    async removeSubscription(userId: string, endpoint: string) {
        try {
            return await prisma.push_subscriptions.updateMany({
                where: {
                    user_id: userId,
                    endpoint: endpoint,
                },
                data: {
                    is_active: false,
                    updated_at: new Date(),
                },
            })
        } catch (error) {
            logger.error('Error removing push subscription:', error)
            throw error
        }
    }
}

export const webPushService = new WebPushService()
