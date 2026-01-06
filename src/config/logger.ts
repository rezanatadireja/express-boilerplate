import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { ENV } from './env';

const logLevel = ENV.NODE_ENV === 'production' ? 'info' : 'debug';

// Format kustom untuk logging
const customFormat = winston.format.printf((info) => {
    const datetime = new Date()
        .toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        })
        .replace(/\./g, ':')
        .replace(/,/g, ''); // Menghapus tanda koma

    const { level, message, method, url, responseTime } = info;
    return `${datetime} ${level}: ${method || ''} ${url || ''} ${responseTime ? `${responseTime} ms` : ''} ${message}`;
});

const formatConfig = winston.format.combine(winston.format.colorize(), customFormat);

const transports: winston.transport[] = [
    new winston.transports.Console({
        level: logLevel,
        format: formatConfig,
    }),
];

if (ENV.NODE_ENV === 'production') {
    transports.push(
        new DailyRotateFile({
            filename: 'logs/error-%DATE%.log',
            datePattern: 'YYYY-MM-DD',
            level: 'error',
            maxSize: '20m',
            maxFiles: '14d',
        }),
        new DailyRotateFile({
            filename: 'logs/combined-%DATE%.log',
            datePattern: 'YYYY-MM-DD',
            maxSize: '20m',
            maxFiles: '14d',
        }),
    );
}

export const logger = winston.createLogger({
    level: ENV.NODE_ENV === 'production' ? 'info' : 'debug',
    format: formatConfig,
    transports,
});

export const requestLogger = winston.createLogger({
    format: formatConfig,
    transports: [
        new (DailyRotateFile as any)({
            filename: 'logs/requests-%DATE%.log',
            datePattern: 'YYYY-MM-DD',
            maxSize: '20m',
            maxFiles: '14d',
        }) as winston.transport,
    ],
});
