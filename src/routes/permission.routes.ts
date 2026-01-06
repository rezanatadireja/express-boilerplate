import { Router } from 'express'
import { PermissionController } from '@/controllers/permission.controller'
import { PermissionService } from '@/services/permission.service'
import { validateRequest } from '@/middleware/validateRequest'
import { requireAuth, requireRole } from '@/middleware/authMiddleware'
import { createPermissionSchema, updatePermissionSchema } from '@/validators/permission.schema'
import { cache } from '@/middleware/cacheMiddleware'

const router = Router()
const permissionService = new PermissionService()
const permissionController = new PermissionController(permissionService)

/**
 * @swagger
 * tags:
 *   name: Permissions
 *   description: Permission management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Permission:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         guard_web:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

// Protected routes - all routes require authentication
router.use(requireAuth)

/**
 * @swagger
 * /permissions:
 *   get:
 *     summary: Get all permissions
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Permission'
 */
router.get('/', cache({ duration: 300 }), permissionController.getAllPermissions)

/**
 * @swagger
 * /permissions/{id}:
 *   get:
 *     summary: Get permission by ID
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Permission details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Permission'
 */
router.get('/:id', requireRole(['ADMIN']), cache({ duration: 60 }), permissionController.getPermissionById)

/**
 * @swagger
 * /permissions:
 *   post:
 *     summary: Create new permission
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - guard_web
 *             properties:
 *               name:
 *                 type: string
 *               guard_web:
 *                 type: string
 */
router.post('/', requireRole(['ADMIN']), validateRequest(createPermissionSchema), permissionController.createPermission)

/**
 * @swagger
 * /permissions/{id}:
 *   put:
 *     summary: Update permission
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 */
router.put(
    '/:id',
    requireRole(['ADMIN']),
    validateRequest(updatePermissionSchema),
    permissionController.updatePermission,
)

/**
 * @swagger
 * /permissions/{id}:
 *   delete:
 *     summary: Delete permission
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 */
router.delete('/:id', requireRole(['ADMIN']), permissionController.deletePermission)

router.post('/generate', requireRole(['superadmin']), permissionController.generatePermissions)

export default router
