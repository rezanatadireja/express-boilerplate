import { z } from 'zod'

export const signupSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email format'),
        firstName: z.string().min(2, 'First Name must be at least 2 characters'),
        middleName: z.string().min(2, 'Middle Name must be at least 2 characters'),
        lastName: z.string().min(2, 'Last Name must be at least 2 characters'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        nik: z.string().length(16, 'NIK must be exactly 16 digits').regex(/^\d+$/, 'NIK must contain only numbers'),
        mobilePhoneNumber: z
            .string()
            .regex(/^(\+62|62|0)[0-9]{9,13}$/, 'Invalid mobile phone number format')
            .optional(),
    }),
})

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email address').min(1, 'Email is required'),
        password: z.string().min(6),
    }),
})

export const refreshTokenSchema = z.object({
    body: z.object({
        refreshToken: z.string().min(1, 'Refresh token is required'),
    }),
})

export const resendVerificationSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email address'),
    }),
})

export const verifyEmailSchema = z.object({
    params: z.object({
        token: z.string().min(1, 'Verification token is required'),
    }),
})

export const forgotPasswordSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email address'),
    }),
})

export const resetPasswordSchema = z.object({
    params: z.object({
        token: z.string().min(1, 'Reset token is required'),
    }),
    body: z.object({
        password: z
            .string()
            .min(8)
            .max(100)
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
                'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
            ),
    }),
})
