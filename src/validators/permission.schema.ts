import { z } from "zod";

export const createPermissionSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    guard_web: z.string().min(1)
  })
});

export const updatePermissionSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    guard_web: z.string().min(1).optional()
  })
});