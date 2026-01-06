import { Router } from 'express'
import { RoleController } from '@/controllers/role.controller'
import { RoleService } from '@/services/role.service'
import { validateRequest } from '@/middleware/validateRequest'
import { requireAuth, requireRole } from '@/middleware/authMiddleware'
import { createRoleSchema, updateRoleSchema } from '@/validators/role.schema'
import { cache } from '@/middleware/cacheMiddleware'

const router = Router()
const roleService = new RoleService()
const roleController = new RoleController(roleService)

/**
 * @swagger
 * tags:
 *   name: Roles
 *   description: Role management endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Role:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         guard_web:
 *           type: string
 *         permissions:
 *           type: array
 *           items:
 *             type: string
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
 * /roles:
 *   get:
 *     summary: Get all roles
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of roles
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Role'
 */
router.get('/', requireAuth, cache({ duration: 300 }), roleController.getAllRoles)

/**
 * @swagger
 * /roles/{id}:
 *   get:
 *     summary: Get role by ID
 *     tags: [Roles]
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
 *         description: Role details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Role'
 */
router.get('/:id', cache({ duration: 60 }), roleController.getRoleById)

/**
 * @swagger
 * /roles:
 *   post:
 *     summary: Create new role
 *     tags: [Roles]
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
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 */
router.post('/', validateRequest(createRoleSchema), roleController.createRole)

/**
 * @swagger
 * /roles/{id}:
 *   put:
 *     summary: Update role
 *     tags: [Roles]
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
router.put('/:id', validateRequest(updateRoleSchema), roleController.updateRole)

/**
 * @swagger
 * /roles/{id}:
 *   delete:
 *     summary: Delete role
 *     tags: [Roles]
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
router.delete('/:id', requireRole(['ADMIN']), roleController.deleteRole)

// Permission management routes
// router.post('/:roleId/permissions/assign', roleController.assignPermissions)
// router.put('/:roleId/permissions', roleController.updatePermissions)
// router.delete('/:roleId/permissions/remove', roleController.removePermissions)
// router.delete('/:roleId/permissions/all', roleController.removeAllPermissions)
// router.get('/:roleId/permissions', roleController.getRolePermissions)
// router.post('/:roleId/permissions/check', roleController.checkPermissions)

export default router
