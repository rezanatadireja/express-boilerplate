import { z } from 'zod';

export const logSchema = z.object({
  body: z.object({
    type: z.enum(['create', 'update', 'delete', 'login', 'error']),
    userId: z.string().uuid().optional(),
    url: z.string().optional(),
    model: z.string().optional(),
    activity: z.string().optional(),
    visitor: z.string().optional(),
  }),
});

export const activityLogSchema = z.object({
  body: z.object({
    model: z.string().optional(),
    activity: z.string().optional(),
    visitor: z.string().optional(),
  }),
});