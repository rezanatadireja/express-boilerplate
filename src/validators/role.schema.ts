import { z } from "zod";

export const createRoleSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    guard_web: z.string().min(1),
    permissions: z.array(z.string()).optional()
  })
});

export const updateRoleSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    guard_web: z.string().min(1).optional(),
    permissions: z.array(z.string()).optional()
  })
});