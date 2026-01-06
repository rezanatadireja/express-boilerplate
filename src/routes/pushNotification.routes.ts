import { Router } from 'express'
import { PushNotificationController } from '@/controllers/pushNotification.controller'
import { requireAuth } from '@/middleware/authMiddleware'

const router = Router()
const pushNotificationController = new PushNotificationController()

/**
 * @swagger
 * /push/vapid-public-key:
 *   get:
 *     summary: Get VAPID public key
 *     tags: [Push Notifications]
 *     responses:
 *       200:
 *         description: VAPID public key retrieved successfully
 */
router.get('/vapid-public-key', pushNotificationController.getVapidPublicKey)

/**
 * @swagger
 * /push/subscribe:
 *   post:
 *     summary: Subscribe to push notifications
 *     tags: [Push Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               subscription:
 *                 type: object
 *                 properties:
 *                   endpoint:
 *                     type: string
 *                   keys:
 *                     type: object
 *                     properties:
 *                       p256dh:
 *                         type: string
 *                       auth:
 *                         type: string
 *     responses:
 *       200:
 *         description: Successfully subscribed to push notifications
 */
router.post('/subscribe', requireAuth, pushNotificationController.subscribe)

/**
 * @swagger
 * /push/unsubscribe:
 *   post:
 *     summary: Unsubscribe from push notifications
 *     tags: [Push Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               endpoint:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successfully unsubscribed from push notifications
 */
router.post('/unsubscribe', requireAuth, pushNotificationController.unsubscribe)

/**
 * @swagger
 * /push/test:
 *   post:
 *     summary: Send test push notification
 *     tags: [Push Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               body:
 *                 type: string
 *     responses:
 *       200:
 *         description: Test notification sent successfully
 */
router.post('/test', requireAuth, pushNotificationController.sendTest)

export default router
