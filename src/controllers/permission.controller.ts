import { Request, Response, NextFunction } from 'express'
import { BaseController } from './base.controller'
import { PermissionService } from '../services/permission.service'

export class PermissionController extends BaseController {
    constructor(private permissionService: PermissionService) {
        super()
    }

    createPermission = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { name, guard_web } = req.body
            return await this.permissionService.createPermission({ name, guard_web })
        })
    }

    getAllPermissions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            return await this.permissionService.getAllPermissions()
        })
    }

    getPermissionById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { id } = req.params
            return await this.permissionService.getPermissionById(id)
        })
    }

    updatePermission = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { id } = req.params
            const { name, guard_web } = req.body
            return await this.permissionService.updatePermission(id, {
                name,
                guard_web,
            })
        })
    }

    deletePermission = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { id } = req.params
            return await this.permissionService.deletePermission(id)
        })
    }

    generatePermissions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const { modeuleName, role } = req.body
            return await this.permissionService.generatePermissions(modeuleName, role)
        })
    }
}
