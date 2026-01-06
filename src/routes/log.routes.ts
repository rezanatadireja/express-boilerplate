import { Router } from 'express'
import { LogController } from '@/controllers/log.controller'
import { LogService } from '@/services/log.service'
import { requireAuth, requireRole } from '@/middleware/authMiddleware'
import { validateRequest } from '@/middleware/validateRequest'
import { logSchema } from '@/validators/log.validator'

const router = Router()
const logService = new LogService()
const logController = new LogController(logService)

/**
 * @swagger
 * tags:
 *   name: Logs
 *   description: System logging endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     LogEntry:
 *       type: object
 *       properties:
 *         userId:
 *           type: string
 *           format: uuid
 *           description: ID of the user performing the action
 *         url:
 *           type: string
 *           description: URL where the action occurred
 *         model:
 *           type: string
 *           description: Model/entity being affected
 *         activity:
 *           type: string
 *           description: Description of the activity
 *         visitor:
 *           type: string
 *           description: IP address or visitor identifier
 *         type:
 *           type: string
 *           enum: [create, update, delete, login, error]
 *           description: Type of log entry
 */

// Protected routes - require authentication
router.use(requireAuth)

/**
 * @swagger
 * /logs:
 *   post:
 *     summary: Create a general log entry
 *     tags: [Logs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LogEntry'
 *     responses:
 *       201:
 *         description: Log entry created successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post('/', validateRequest(logSchema), logController.createLog)

/**
 * @swagger
 * /logs/activity/create:
 *   post:
 *     summary: Log a create activity
 *     tags: [Logs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               model:
 *                 type: string
 *               activity:
 *                 type: string
 *               visitor:
 *                 type: string
 *     responses:
 *       201:
 *         description: Create activity logged successfully
 */
router.post('/activity/create', logController.createActivityLog)

/**
 * @swagger
 * /logs/activity/update:
 *   post:
 *     summary: Log an update activity
 *     tags: [Logs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               model:
 *                 type: string
 *               activity:
 *                 type: string
 *               visitor:
 *                 type: string
 *     responses:
 *       201:
 *         description: Update activity logged successfully
 */
router.post('/activity/update', logController.updateActivityLog)

/**
 * @swagger
 * /logs/activity/delete:
 *   post:
 *     summary: Log a delete activity
 *     tags: [Logs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               model:
 *                 type: string
 *               activity:
 *                 type: string
 *               visitor:
 *                 type: string
 *     responses:
 *       201:
 *         description: Delete activity logged successfully
 */
router.post('/activity/delete', logController.deleteActivityLog)

/**
 * @swagger
 * /logs/login:
 *   post:
 *     summary: Log a login activity
 *     tags: [Logs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Login activity logged successfully
 */
router.post('/login', logController.loginLog)

/**
 * @swagger
 * /logs/error:
 *   post:
 *     summary: Log an error
 *     tags: [Logs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               model:
 *                 type: string
 *               activity:
 *                 type: string
 *               visitor:
 *                 type: string
 *     responses:
 *       201:
 *         description: Error logged successfully
 */
router.post('/error', logController.errorLog)

export default router
