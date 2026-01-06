import { Router } from 'express'
import { JobsController } from '@/controllers/jobs.controller'
import { requireAuth } from '@/middleware/authMiddleware'

const router = Router()
const jobsController = new JobsController()

/**
 * @swagger
 * tags:
 *   name: Jobs
 *   description: Job queue management endpoints
 */

/**
 * @swagger
 * /jobs/stats:
 *   get:
 *     summary: Get queue statistics
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Queue statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     pending:
 *                       type: number
 *                     failed:
 *                       type: number
 *                     bull:
 *                       type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/stats', requireAuth, jobsController.getQueueStats)

/**
 * @swagger
 * /jobs/retry-failed:
 *   post:
 *     summary: Retry failed jobs
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Maximum number of jobs to retry
 *     responses:
 *       200:
 *         description: Failed jobs retried successfully
 *       400:
 *         description: Invalid limit parameter
 *       401:
 *         description: Unauthorized
 */
router.post('/retry-failed', requireAuth, jobsController.retryFailedJobs)

/**
 * @swagger
 * /jobs/clean:
 *   delete:
 *     summary: Clean old jobs
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 365
 *           default: 7
 *         description: Remove jobs older than specified days
 *     responses:
 *       200:
 *         description: Old jobs cleaned successfully
 *       400:
 *         description: Invalid days parameter
 *       401:
 *         description: Unauthorized
 */
router.delete('/clean', requireAuth, jobsController.cleanOldJobs)

/**
 * @swagger
 * /jobs/{jobId}:
 *   get:
 *     summary: Get job details by ID
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *         description: Job ID
 *     responses:
 *       200:
 *         description: Job details retrieved successfully
 *       400:
 *         description: Invalid job ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job not found
 */
router.get('/:jobId', requireAuth, jobsController.getJobDetails)

/**
 * @swagger
 * /jobs/queue/{queueName}:
 *   get:
 *     summary: Get jobs by queue name
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: queueName
 *         required: true
 *         schema:
 *           type: string
 *         description: Queue name
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of jobs per page
 *     responses:
 *       200:
 *         description: Jobs retrieved successfully
 *       400:
 *         description: Invalid parameters
 *       401:
 *         description: Unauthorized
 */
router.get('/queue/:queueName', requireAuth, jobsController.getJobsByQueue)

/**
 * @swagger
 * /jobs/toggle:
 *   post:
 *     summary: Pause or resume queue processing
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [pause, resume]
 *                 description: Action to perform on the queue
 *             required:
 *               - action
 *     responses:
 *       200:
 *         description: Queue action performed successfully
 *       400:
 *         description: Invalid action
 *       401:
 *         description: Unauthorized
 */
router.post('/toggle', requireAuth, jobsController.toggleQueue)

// Test endpoint
router.post('/test-email', requireAuth, jobsController.testEmailJob)

export default router
