import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { ENV } from '@/config/env'
import { AppError } from '@/utils/appError'
import { logger } from '@/config/logger'
import { ErrorCode } from '@/utils/errorCodes'
import crypto from 'crypto'
import { EmailService } from './email.service'
import { SignupRequest, SignupResponse } from '@/interfaces/auth/auth.interfaces'
import { jobQueueService } from './jobQueue.service'
import { generateRegisteredNumber } from '../utils/registeredNumberHelper'

const prisma = new PrismaClient()

export class AuthService {
    private emailService: EmailService

    constructor() {
        this.emailService = new EmailService()
    }

    private generateVerificationToken(): string {
        return crypto.randomBytes(32).toString('hex')
    }

    async signup(data: SignupRequest): Promise<SignupResponse> {
        const { email, first_name, middle_name, last_name, password, nik, mobilePhoneNumber } = data

        // Validasi email sudah ada
        const existingUser = await prisma.user.findUnique({ where: { email } })
        if (existingUser) {
            throw new AppError('Email Sudah Digunakan.', 400, ErrorCode.ALREADY_EXISTS)
        }

        // Validasi NIK sudah ada
        const existingCandidate = await prisma.candidates.findFirst({
            where: { identity_number: nik },
        })

        if (existingCandidate) {
            throw new AppError('Nomor Induk Kependudukan Sudah Digunakan.', 400, ErrorCode.ALREADY_EXISTS)
        }

        // Validasi mobile phone number jika ada
        if (mobilePhoneNumber) {
            const existingMobilePhone = await prisma.candidates.findFirst({
                where: { mobile_phone_number: mobilePhoneNumber },
            })
            if (existingMobilePhone) {
                throw new AppError('Nomor Handphone Sudah Digunakan.', 400, ErrorCode.ALREADY_EXISTS)
            }
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const verificationToken = this.generateVerificationToken()
        const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours

        // Perbaikan: Buat username tanpa spasi dan fullName dengan spasi
        const username = `${first_name}${middle_name || ''}${last_name || ''}`.toLowerCase()
        const fullName = [first_name, middle_name, last_name].filter(Boolean).join(' ')

        // Perbaikan: Tambahkan await pada query role
        const role = await prisma.role.findFirst({
            where: { name: 'candidate' },
            select: {
                id: true,
            },
        })

        if (!role) {
            throw new AppError('Role Candiddate Tidak Ditemukan, Silahkan Hubungi Admin.', 404, ErrorCode.NOT_FOUND)
        }

        // Perbaikan: Buat user dengan include roles dalam response
        const user = await prisma.user.create({
            data: {
                email,
                username: username,
                password: hashedPassword,
                emailVerificationToken: verificationToken,
                emailVerificationExpires: verificationExpires,
                roles: {
                    create: [
                        {
                            role: {
                                connect: {
                                    id: role.id,
                                },
                            },
                        },
                    ],
                },
            },
            select: {
                id: true,
                email: true,
                username: true,
                createdAt: true,
                roles: {
                    select: {
                        role: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
        })

        // Generate registered number untuk candidate
        const registeredNumber = await generateRegisteredNumber()

        // Buat candidate
        const candidate = await prisma.candidates.create({
            data: {
                user_id: user.id,
                registered_number: registeredNumber,
                join_date: new Date(),
                identity_number: nik,
                first_name: first_name,
                middle_name: middle_name || null,
                last_name: last_name || null,
                email: email,
                mobile_phone_number: mobilePhoneNumber,
            },
            select: {
                id: true,
                identity_number: true,
                mobile_phone_number: true,
                createdAt: true,
            },
        })

        // Send verification email with better error handling
        await jobQueueService.addEmailJob({
            email,
            username: username,
            verificationToken,
            type: 'verification',
        })

        // Send web push notification for new user signup
        await jobQueueService.addWebPushJob({
            userId: user.id,
            title: 'Selamat Datang! 🎉',
            body: `Halo ${username}, terima kasih telah mendaftar. Silakan verifikasi email Anda.`,
            type: 'welcome', // Add type
            icon: '/icon-192x192.png',
            badge: '/badge-72x72.png',
            data: {
                type: 'welcome',
                userId: user.id,
                url: '/verify-email',
            },
            actions: [
                {
                    action: 'verify',
                    title: 'Verifikasi Email',
                    icon: '/verify-icon.png',
                },
                {
                    action: 'dismiss',
                    title: 'Tutup',
                },
            ],
        })

        return {
            id: user.id,
            email: user.email,
            username: user.username,
            nik: candidate.identity_number,
            mobilePhoneNumber: candidate.mobile_phone_number || undefined,
            createdAt: user.createdAt,
        }
    }

    async verifyEmail(token: string) {
        const user = await prisma.user.findFirst({
            where: {
                emailVerificationToken: token,
                emailVerificationExpires: {
                    gt: new Date(),
                },
                emailVerified: null,
            },
        })

        if (!user) {
            throw new AppError('Token verifikasi tidak valid atau sudah kadaluarsa', 400, ErrorCode.INVALID_TOKEN)
        }

        await prisma.user.update({
            where: { id: user.id },
            data: {
                emailVerified: new Date(),
                emailVerificationToken: null,
                emailVerificationExpires: null,
            },
        })

        return { message: 'Yeay. . . Akun / Email anda sudah terverifikasi, silahkan untuk login kembali.' }
    }

    private async cleanupExpiredTokens() {
        await prisma.user.updateMany({
            where: {
                emailVerificationExpires: {
                    lt: new Date(),
                },
                emailVerified: null,
            },
            data: {
                emailVerificationToken: null,
                emailVerificationExpires: null,
            },
        })
    }

    async resendVerificationEmail(email: string) {
        // Clean up expired tokens first
        await this.cleanupExpiredTokens()

        const user = await prisma.user.findUnique({
            where: { email },
        })

        if (!user) {
            throw new AppError('Ooppss, User tidak ditemukan.', 404, ErrorCode.NOT_FOUND)
        }

        if (user.emailVerified) {
            throw new AppError('Akun / Email sudah terverifikasi.', 400, ErrorCode.INVALID_REQUEST)
        }

        const verificationToken = this.generateVerificationToken()
        await prisma.user.update({
            where: { id: user.id },
            data: {
                emailVerificationToken: verificationToken,
                emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
            },
        })

        await this.emailService.sendVerificationEmail(user.email, user.username, verificationToken)

        return { message: 'Email verifikasi berhasil dikirim, silahkan periksa email anda.' }
    }

    private async getUserRoles(userId: string) {
        const userWithRoles = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                roles: {
                    include: {
                        role: {
                            include: {
                                permissions: {
                                    include: {
                                        permission: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        })

        return (
            userWithRoles?.roles.map((userRole) => ({
                ...userRole.role,
                permissions: userRole.role.permissions.map((rp) => rp.permission),
            })) || []
        )
    }

    async login(emailOrUsername: string, password: string) {
        const isEmail = emailOrUsername.includes('@')

        const user = await prisma.user.findFirst({
            where: isEmail ? { email: emailOrUsername } : { username: emailOrUsername },
        })

        if (!user || !user.password) {
            throw new AppError('Invalid credentials', 401, ErrorCode.INVALID_CREDENTIALS)
        }

        // Check if user is banned
        if (user.isBanned === 1 || user.status === 0) {
            throw new AppError('Account is banned due to multiple failed login attempts', 401, ErrorCode.UNAUTHORIZED)
        }

        if (!user.emailVerified) {
            throw new AppError('Please verify your email before logging in', 401, ErrorCode.UNAUTHORIZED)
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        // If password is invalid, increment failed login attempts
        if (!isPasswordValid) {
            // Increment failed login attempts
            const newFailedAttempts = user.countLogin + 1

            // Check if this is the 5th failed attempt
            if (newFailedAttempts >= 5) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: {
                        countLogin: newFailedAttempts,
                        isBanned: 1,
                        status: 0,
                    },
                })
                throw new AppError(
                    'Account has been banned due to 5 failed login attempts',
                    401,
                    ErrorCode.UNAUTHORIZED,
                )
            } else {
                await prisma.user.update({
                    where: { id: user.id },
                    data: {
                        countLogin: newFailedAttempts,
                    },
                })
                throw new AppError(
                    `Invalid credentials. ${5 - newFailedAttempts} attempts remaining before account ban`,
                    401,
                    ErrorCode.INVALID_CREDENTIALS,
                )
            }
        }

        // Get user roles and permissions
        const roles = await this.getUserRoles(user.id)

        const roleName = roles.map((role) => role.name)

        const accessToken = this.generateAccessToken(user.id, roleName.join(','))
        const refreshToken = this.generateRefreshToken(user.id)

        // Reset failed login attempts on successful login
        await prisma.user.update({
            where: { id: user.id },
            data: {
                refreshToken,
                lastLogin: new Date(),
                countLogin: 0, // Reset failed attempts on successful login
            },
        })

        return {
            accessToken: accessToken,
            refreshToken: refreshToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.username,
                roles: roles.map((role) => ({
                    name: role.name,
                    permissions: role.permissions.map((p) => p.name),
                })),
                isCandidate: roles.some((role) => role.name.toLowerCase() === 'candidate'),
            },
        }
    }

    async refresh(refreshToken: string) {
        if (!refreshToken) {
            throw new AppError('Refresh token is required', 400, ErrorCode.INVALID_TOKEN)
        }

        try {
            const decoded = jwt.verify(refreshToken, ENV.REFRESH_TOKEN_SECRET) as {
                userId: string
            }

            logger.debug('Processing refresh token request', {
                userId: decoded.userId,
                context: 'AuthService.refresh',
            })

            const user = await prisma.user.findFirst({
                where: {
                    id: decoded.userId,
                    refreshToken: refreshToken,
                },
            })

            if (!user) {
                throw new AppError('Invalid refresh token', 401, ErrorCode.INVALID_TOKEN)
            }
            const roles = await this.getUserRoles(user.id)

            const accessToken = this.generateAccessToken(user.id)
            const newRefreshToken = this.generateRefreshToken(user.id)

            await prisma.user.update({
                where: { id: user.id },
                data: { refreshToken: newRefreshToken },
            })

            return {
                accessToken,
                refreshToken: newRefreshToken,
                user: {
                    id: user.id,
                    email: user.email,
                    username: user.username,
                    roles: roles.map((role) => ({
                        name: role.name,
                        permissions: role.permissions.map((p) => p.name),
                    })),
                },
            }
        } catch (error) {
            logger.error('Refresh token error', {
                error,
                context: 'AuthService.refresh',
            })
            throw new AppError('Invalid refresh token', 401, ErrorCode.INVALID_TOKEN)
        }
    }

    async logout(userId: string) {
        if (!userId) {
            throw new AppError('User ID is required', 400, ErrorCode.INVALID_INPUT)
        }

        try {
            await prisma.user.update({
                where: { id: userId },
                data: { refreshToken: null },
            })
        } catch (error) {
            logger.error('Logout error', {
                error,
                userId,
                context: 'AuthService.logout',
            })
            throw new AppError('Failed to logout', 500, ErrorCode.INTERNAL_SERVER_ERROR)
        }
    }

    private generateAccessToken(userId: string, roles: string): string {
        return jwt.sign({ userId, roles }, ENV.JWT_SECRET, {
            expiresIn: ENV.JWT_EXPIRY,
        })
    }

    private generateRefreshToken(userId: string): string {
        return jwt.sign({ userId }, ENV.REFRESH_TOKEN_SECRET, {
            expiresIn: ENV.REFRESH_TOKEN_EXPIRY,
        })
    }

    async forgotPassword(email: string) {
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) {
            throw new AppError('User not found', 404, ErrorCode.NOT_FOUND)
        }

        const resetToken = this.generateVerificationToken()

        // Menggunakan timezone Indonesia (WIB = UTC+7)
        const now = new Date()
        const wibTime = new Date(now.getTime() + 7 * 60 * 60 * 1000) // UTC + 7 jam
        const resetExpires = new Date(wibTime.getTime() + 60 * 60 * 1000) // 1 hour dari waktu WIB

        await prisma.user.update({
            where: { id: user.id },
            data: {
                passwordResetToken: resetToken,
                passwordResetExpires: resetExpires,
            },
        })

        try {
            await this.emailService.sendPasswordResetEmail(user.email, user.username, resetToken)
            return { message: 'Password reset email sent' }
        } catch (error) {
            // If email fails, clear the reset token
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    passwordResetToken: null,
                    passwordResetExpires: null,
                },
            })
            throw error
        }
    }

    async resetPassword(token: string, newPassword: string) {
        const user = await prisma.user.findFirst({
            where: {
                passwordResetToken: token,
                passwordResetExpires: {
                    gt: new Date(),
                },
            },
        })

        if (!user) {
            throw new AppError('Invalid or expired reset token', 400, ErrorCode.INVALID_TOKEN)
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10)

        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                passwordResetToken: null,
                passwordResetExpires: null,
            },
        })

        return { message: 'Password reset successfully' }
    }
}
