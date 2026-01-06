import { Request, Response, NextFunction } from 'express'
import { UserService } from '@/services/user.service'
import { BaseController } from './base.controller'
import { AppError } from '@/utils/appError'
import { CreateUserRequest, UpdateUserRequest } from '../interfaces/user/user.interfaces'

export class UserController extends BaseController {
    constructor(private userService: UserService) {
        super()
    }

    getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const page = req.query.page ? Number(req.query.page) : 1
            const limit = req.query.limit ? Number(req.query.limit) : 10
            const keyword = req.query.keyword ? String(req.query.keyword) : undefined
            const withPagination = req.query.pagination ? req.query.pagination === 'true' : true
            const role = req.query.role ? String(req.query.role) : undefined
            const orderBy = req.query.orderBy ? String(req.query.orderBy) : undefined
            const sort = req.query.sort ? String(req.query.sort) : 'asc'

            const result = await this.userService.getAll(
                page,
                limit,
                keyword,
                withPagination,
                role,
                orderBy,
                sort as 'asc' | 'desc',
            )
            if (!result.data || result.data.length === 0) {
                return {
                    data: [],
                    message: 'Data not found',
                    ...(withPagination && { meta: result.meta }),
                }
            }
            return {
                data: result.data,
                ...(withPagination && { meta: result.meta }),
            }
        })
    }

    getUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            // if (!req.user || (req.user.role !== 'ADMIN' && req.user.userId !== req.params.id)) {
            //     throw new AppError('Not authorized to access this profile', 403)
            // }
            return await this.userService.getUserById(req.params.id)
        })
    }

    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            // Dalam method create user
            const userData: CreateUserRequest = {
                username: req.body.username,
                email: req.body.email,
                password: req.body.password,
                roleIds: req.body.roleIds, // Array of role IDs dari request
            }

            return await this.userService.createUser(userData, req.user?.userId)
        })
    }

    update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            const userData: UpdateUserRequest = {
                username: req.body.username,
                email: req.body.email,
                password: req.body.password,
                roleIds: req.body.roleIds, // Array of role IDs dari request
            }

            return await this.userService.updateUser(req.params.id, userData, req.user?.userId)
        })
    }

    delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleRequest(req, res, next, async () => {
            await this.userService.deleteUser(req.params.id)
            return null
        })
    }
}
