import e, { Request, Response, NextFunction } from 'express'
import { BaseController } from './base.controller'
import { RoleService } from '../services/role.service'
import { AppError } from '@/utils/appError'

export class RoleController extends BaseController {
    constructor(private roleService: RoleService) {
        super()
    }

    createRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { name, guard_web, permissions } = req.body
            return await this.roleService.createRole({
                name,
                guard_web,
                permissions,
            })
        })
    }

    getAllRoles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const page = req.query.page ? Number(req.query.page) : 1
            const limit = req.query.limit ? Number(req.query.limit) : 10
            const keyword = req.query.keyword ? String(req.query.keyword) : undefined
            const withPagination = req.query.pagination ? req.query.pagination === 'true' : true
            const orderBy = req.query.orderBy ? String(req.query.orderBy) : undefined
            const sort = req.query.sort ? String(req.query.sort) : 'asc'

            const result = await this.roleService.getAllRoles(
                page,
                limit,
                keyword,
                withPagination,
                orderBy,
                sort as 'desc' | 'asc',
            )

            if (!result.data || result.data.length === 0) {
                if (keyword) {
                    return {
                        data: [],
                        message: 'Data tidak ditemukan',
                    }
                }
                return {
                    data: [],
                    message: 'Data tidak ditemukan',
                    ...(withPagination && { meta: result.meta }),
                }
            }

            return {
                data: result.data,
                ...(withPagination && { meta: result.meta }),
            }
        })
    }

    getRoleById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { id } = req.params
            return await this.roleService.getRoleById(id)
        })
    }

    updateRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { id } = req.params
            const { name, guard_web, permissions } = req.body
            return await this.roleService.updateRole(id, {
                name,
                guard_web,
                permissions,
            })
        })
    }

    deleteRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { id } = req.params
            return await this.roleService.deleteRole(id)
        })
    }

    /**
     * Assign permissions to a role
     */
    assignPermissions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { roleId, permissionIds } = req.body

            if (!permissionIds || !Array.isArray(permissionIds) || permissionIds.length === 0) {
                throw new AppError('Permission IDs are required and must be a non-empty array', 400)
            }

            return await this.roleService.assignPermissionsToRole(roleId, permissionIds)
        })
    }

    /**
     * Update role permissions (replace all)
     */
    async updatePermissions(req: Request, res: Response, next: NextFunction) {
        try {
            const { roleId } = req.params
            const { permissionIds } = req.body

            if (!permissionIds || !Array.isArray(permissionIds)) {
                return res.status(400).json({
                    success: false,
                    message: 'Permission IDs are required and must be an array',
                })
            }

            const result = await this.roleService.updateRolePermissions(roleId, permissionIds)

            res.status(200).json({
                success: true,
                message: 'Role permissions updated successfully',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    /**
     * Remove specific permissions from role
     */
    async removePermissions(req: Request, res: Response, next: NextFunction) {
        try {
            const { roleId } = req.params
            const { permissionIds } = req.body

            if (!permissionIds || !Array.isArray(permissionIds) || permissionIds.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Permission IDs are required and must be a non-empty array',
                })
            }

            const result = await this.roleService.removePermissionsFromRole(roleId, permissionIds)

            res.status(200).json({
                success: true,
                message: 'Permissions removed successfully',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    /**
     * Remove all permissions from role
     */
    async removeAllPermissions(req: Request, res: Response, next: NextFunction) {
        try {
            const { roleId } = req.params

            const result = await this.roleService.removeAllPermissionsFromRole(roleId)

            res.status(200).json({
                success: true,
                message: 'All permissions removed successfully',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }

    /**
     * Get role permissions
     */
    async getRolePermissions(req: Request, res: Response, next: NextFunction) {
        try {
            const { roleId } = req.params

            const permissions = await this.roleService.getRolePermissions(roleId)

            res.status(200).json({
                success: true,
                message: 'Role permissions retrieved successfully',
                data: permissions,
            })
        } catch (error) {
            next(error)
        }
    }

    /**
     * Check role permissions
     */
    async checkPermissions(req: Request, res: Response, next: NextFunction) {
        try {
            const { roleId } = req.params
            const { permissionIds } = req.body

            if (!permissionIds || !Array.isArray(permissionIds) || permissionIds.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Permission IDs are required and must be a non-empty array',
                })
            }

            const result = await this.roleService.checkRolePermissions(roleId, permissionIds)

            res.status(200).json({
                success: true,
                message: 'Permission check completed',
                data: result,
            })
        } catch (error) {
            next(error)
        }
    }
}
