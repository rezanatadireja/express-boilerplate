import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '@/utils/jwt'
import { AppError } from '@/utils/appError'

export const isAuthenticated = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.headers.authorization?.split(' ')[1]
        if (!token) {
            throw new AppError('No token provided', 401)
        }

        const decoded = await verifyToken(token)
        req.user = decoded
        next()
    } catch (error) {
        next(new AppError('Invalid token', 401))
    }
}

export const hasRole = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError('Unauthorized', 401))
        }

        if (!roles.includes(req.user.role)) {
            return next(new AppError('Forbidden - Insufficient permissions', 403))
        }

        next()
    }
}
