import { Request, Response, NextFunction } from 'express'
import { AnyZodObject, ZodError } from 'zod'
import { ValidationError } from '@/utils/errorHandler'

export const validateRequest = (schema: AnyZodObject) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            schema.parse({
                body: req.body,
                query: req.query,
                params: req.params,
                headers: req.headers,
            })
            next()
        } catch (error) {
            if (error instanceof ZodError) {
                const validationErrors = error.errors.map((err) => ({
                    field: err.path[1],
                    message: err.message,
                    code: err.code,
                }))
                next(new ValidationError('Validation failed', validationErrors))
                return
            }
            next(new ValidationError('Invalid request data'))
        }
    }
}
