import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export class LogService {
    static async created_log({
        userId,
        url,
        model,
        activity,
        visitor,
    }: {
        userId?: string
        url?: string
        model?: string
        activity?: string
        visitor?: string
    }) {
        await prisma.logs.create({
            data: {
                user_id: userId ?? null,
                url: url ?? null,
                model: model ?? null,
                type: 'create',
                activity: activity ?? null,
                visitor: visitor ?? null,
            },
        })
    }

    static async updated_log({
        userId,
        url,
        model,
        activity,
        visitor,
    }: {
        userId?: string
        url?: string
        model?: string
        activity?: string
        visitor?: string
    }) {
        await prisma.logs.create({
            data: {
                user_id: userId ?? null,
                url: url ?? null,
                model: model ?? null,
                type: 'update',
                activity: activity ?? null,
                visitor: visitor ?? null,
            },
        })
    }

    static async deleted_log({
        userId,
        url,
        model,
        activity,
        visitor,
    }: {
        userId?: string
        url?: string
        model?: string
        activity?: string
        visitor?: string
    }) {
        await prisma.logs.create({
            data: {
                user_id: userId ?? null,
                url: url ?? null,
                model: model ?? null,
                type: 'delete',
                activity: activity ?? null,
                visitor: visitor ?? null,
            },
        })
    }

    static async login_log({ userId, url, visitor }: { userId?: string; url?: string; visitor?: string }) {
        await prisma.logs.create({
            data: {
                user_id: userId ?? null,
                url: url ?? null,
                model: 'user',
                type: 'login',
                activity: 'User login',
                visitor: visitor ?? null,
            },
        })
    }

    static async error_log({
        userId,
        url,
        model,
        activity,
        visitor,
    }: {
        userId?: string
        url?: string
        model?: string
        activity?: string
        visitor?: string
    }) {
        await prisma.logs.create({
            data: {
                user_id: userId ?? null,
                url: url ?? null,
                model: model ?? null,
                type: 'error',
                activity: activity ?? null,
                visitor: visitor ?? null,
            },
        })
    }
}
