import { z } from 'zod'
import 'dotenv/config'

const envSchema = z.object({
    DATABASE_URL: z.string(),
    PORT: z
        .string()
        .transform(Number)
        .refine((n) => n >= 1024 && n <= 65535, {
            message: 'Port must be between 1024 and 65535',
        }),
    NODE_ENV: z.enum(['development', 'production', 'test']),

    JWT_SECRET: z.string().min(32),
    REFRESH_TOKEN_SECRET: z.string().min(32),
    JWT_EXPIRY: z.string().regex(/^\d+[smhd]$/),
    REFRESH_TOKEN_EXPIRY: z.string().regex(/^\d+[smhd]$/),

    OAUTH_CLIENT_ID: z.string().min(1, 'OAuth client ID is required'),
    OAUTH_CLIENT_SECRET: z.string().min(1, 'OAuth client secret is required'),

    AUTH_SERVICE_URL: z.string().url().min(1, 'Auth service URL is required'),

    JWKS_URI: z.string().url().min(1, 'JWKS URI is required'),
    JWKS_AUDIENCE: z.string().min(1, 'JWKS audience is required'),
    JWKS_ISSUER: z.string().url().min(1, 'JWKS issuer is required'),

    FRONTEND_URL: z.string().url(),

    SMTP_HOST: process.env.NODE_ENV === 'development' ? z.string().optional() : z.string(),
    SMTP_PORT:
        process.env.NODE_ENV === 'development' ? z.string().transform(Number).optional() : z.string().transform(Number),
    SMTP_USER: process.env.NODE_ENV === 'development' ? z.string().optional() : z.string(),
    SMTP_PASSWORD: process.env.NODE_ENV === 'development' ? z.string().optional() : z.string(),
    SMTP_FROM: process.env.NODE_ENV === 'development' ? z.string().email().optional() : z.string().email(),

    APP_NAME:
        process.env.NODE_ENV === 'development' ? z.string().optional().default('Express Boilerplate') : z.string(),
    SERVER_URL: z.string().url(),

    PROMETHEUS_URL: z.string().url().optional().default('http://localhost:9090'),

    MINIO_ENDPOINT: z.string(),
    MINIO_ACCESS_KEY: z.string().min(8, 'MinIO access key must be at least 8 characters'),
    MINIO_SECRET_KEY: z.string().min(8, 'MinIO secret key must be at least 8 characters'),
    MINIO_BUCKET: z.string().min(3, 'MinIO bucket name must be at least 3 characters'),
    MINIO_USE_SSL: z.enum(['true', 'false']).default('false'),

    REDIS_HOST: z.string().optional().default('localhost'),
    REDIS_PORT: z.string().transform(Number).optional().default('6379'),
    REDIS_PASSWORD: z.string().optional(),
    REDIS_DB: z.string().transform(Number).optional().default('10'),

    VAPID_PUBLIC_KEY: z.string().min(1, 'VAPID public key is required'),
    VAPID_PRIVATE_KEY: z.string().min(1, 'VAPID private key is required'),
    VAPID_SUBJECT: z.string().min(1, 'VAPID subject is required'),
})

export const ENV = envSchema.parse(process.env)

// Add validation for production environment
if (process.env.NODE_ENV === 'production') {
    const requiredFields = [
        'SMTP_HOST',
        'SMTP_PORT',
        'SMTP_USER',
        'SMTP_PASSWORD',
        'MINIO_ENDPOINT',
        'MINIO_ACCESS_KEY',
        'MINIO_SECRET_KEY',
        'MINIO_BUCKET',
        'REDIS_HOST',
        'REDIS_PORT',
        'REDIS_PASSWORD',
    ]

    requiredFields.forEach((field) => {
        if (!process.env[field]) {
            throw new Error(`Missing required env variable: ${field}`)
        }
    })
}
