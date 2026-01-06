import { Request, Response, NextFunction } from 'express';
import { logger } from '@/config/logger';

export const loggingMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    const chalk = (await import('chalk')).default;

    res.on('finish', () => {
        const responseTime = Date.now() - start;
        const status = res.statusCode;
        const coloredStatus = status >= 400 ? chalk.red(status) : chalk.green(status);

        logger.info(`${coloredStatus}`, {
            method: req.method,
            url: req.originalUrl,
            responseTime: responseTime.toFixed(3),
        });
    });

    next();
};
