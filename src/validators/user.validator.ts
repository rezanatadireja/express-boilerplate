import { z } from 'zod'

export const createUserSchema = z.object({
    body: z.object({
        username: z.string().min(2).max(99),
        email: z.string().email().max(99),
        password: z.string().min(8).max(100),
        roleIds: z.array(z.string().uuid('Invalid role ID format')).min(1, 'At least one role is required'),
    }),
})

export const updateUserSchema = z.object({
    body: z.object({
        username: z.string().min(2).max(99).optional(),
        email: z.string().email().max(99).optional(),
        roleIds: z.array(z.string().uuid('Invalid role ID format')).min(1, 'At least one role is required').optional(),
    }),
    params: z.object({
        id: z.string().uuid(),
    }),
})
