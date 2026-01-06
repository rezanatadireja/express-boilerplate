import { Response } from 'express'

export class ApiResponse {
    static success(res: Response, data: any = null, message: string = 'Success'): void {
        res.status(200).json({
            success: true,
            message,
            data,
        })
    }

    static error(res: Response, message: string, statusCode: number = 400, code?: string): void {
        res.status(statusCode).json({
            success: false,
            message,
            code,
            ...(process.env.NODE_ENV === 'development' && { stack: new Error().stack }),
        })
    }

    static paginated(
        res: Response,
        data: any[],
        withPagination: boolean = true,
        meta: {
            total: number
            page: number
            limit: number
            total_pages: number
            [key: string]: any
        },
        message: string = 'Success',
    ): void {
        if (withPagination) {
            res.status(200).json({
                success: true,
                message,
                data,
                meta,
            })
        } else {
            res.status(200).json({
                success: true,
                message,
                data,
            })
        }
    }
}
