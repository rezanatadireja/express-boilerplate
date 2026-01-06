import { Request, Response, NextFunction } from 'express'
import { BaseController } from './base.controller'
import { webPushService } from '@/services/webPush.service'
import { ENV } from '@/config/env'

export class PushNotificationController extends BaseController {
    // Get VAPID public key
    getVapidPublicKey = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            return {
                publicKey: ENV.VAPID_PUBLIC_KEY,
            }
        })
    }

    // Subscribe to push notifications
    subscribe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId
            const { subscription } = req.body
            const userAgent = req.get('User-Agent')

            if (!userId) {
                throw new Error('User not authenticated')
            }

            const result = await webPushService.saveSubscription(userId, subscription, userAgent)

            return {
                message: 'Successfully subscribed to push notifications',
                subscription: result,
            }
        })
    }

    // Unsubscribe from push notifications
    unsubscribe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId
            const { endpoint } = req.body

            if (!userId) {
                throw new Error('User not authenticated')
            }

            await webPushService.removeSubscription(userId, endpoint)

            return {
                message: 'Successfully unsubscribed from push notifications',
            }
        })
    }

    // Send test notification
    sendTest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userId = req.user?.userId
            const { title, body } = req.body

            if (!userId) {
                throw new Error('User not authenticated')
            }

            const result = await webPushService.sendNotificationToUser(userId, {
                title: title || 'Test Notification',
                body: body || 'This is a test notification',
                type: 'test',
            })

            return {
                message: 'Test notification sent',
                result,
            }
        })
    }
}
