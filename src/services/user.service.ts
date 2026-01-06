import { PrismaClient } from '@prisma/client'
import { AppError } from '@/utils/appError'
import { CreateUserRequest, UpdateUserRequest, UserResponse } from '@/interfaces/user/user.interfaces'
import bcrypt from 'bcrypt'
import { LogService } from './log.service'

const prisma = new PrismaClient()

export class UserService {
    async getAll(
        page = 1,
        limit = 10,
        keyword?: string,
        withPagination = true,
        roleFilter?: string,
        orderBy = 'createdAt',
        orderDirection: 'asc' | 'desc' = 'desc',
    ) {
        const skip = (page - 1) * limit
        const where: any = { status: 1 }

        // Filter berdasarkan keyword
        if (keyword) {
            where.OR = [
                { username: { contains: keyword, mode: 'insensitive' } },
                { email: { contains: keyword, mode: 'insensitive' } },
                { status: { contains: keyword, mode: 'insensitive' } },
            ]
        }

        // Filter berdasarkan role
        if (roleFilter) {
            where.roles = {
                some: {
                    role: {
                        name: {
                            contains: roleFilter,
                            mode: 'insensitive',
                        },
                    },
                },
            }
        }

        const total = await prisma.user.count({ where })
        const total_pages = Math.ceil(total / limit)

        // Setup dynamic ordering
        const orderConfig: any = {}
        orderConfig[orderBy] = orderDirection

        if (!withPagination) {
            const data = await prisma.user.findMany({
                where,
                select: {
                    id: true,
                    username: true,
                    email: true,
                    countLogin: true,
                    lastLogin: true,
                    logDate: true,
                    deviceId: true,
                    isBanned: true,
                    status: true,
                    emailVerificationExpires: true,
                    emailVerificationToken: true,
                    passwordResetExpires: true,
                    passwordResetToken: true,
                    emailVerified: true,
                    createdAt: true,
                    updatedAt: true,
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
                orderBy: orderConfig,
            })

            return { data }
        }

        if (total === 0) {
            return {
                data: [],
                meta: {
                    total: 0,
                    page,
                    limit,
                    total_pages: 0,
                },
            }
        }

        // Ambil data untuk pagination - PERBAIKAN: gunakan prisma.user bukan prisma.positions
        const data = await prisma.user.findMany({
            take: limit,
            skip,
            where,
            select: {
                id: true,
                username: true,
                email: true,
                countLogin: true,
                lastLogin: true,
                logDate: true,
                deviceId: true,
                isBanned: true,
                status: true,
                emailVerificationExpires: true,
                emailVerificationToken: true,
                passwordResetExpires: true,
                passwordResetToken: true,
                emailVerified: true,
                createdAt: true,
                updatedAt: true,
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
            orderBy: orderConfig,
        })

        // Return dengan format pagination
        return {
            data,
            meta: {
                total,
                page,
                limit,
                total_pages,
            },
        }
    }

    async getUserById(id: string) {
        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                username: true,
                email: true,
                countLogin: true,
                lastLogin: true,
                logDate: true,
                deviceId: true,
                isBanned: true,
                status: true,
                emailVerificationExpires: true,
                emailVerificationToken: true,
                passwordResetExpires: true,
                passwordResetToken: true,
                emailVerified: true,
                createdAt: true,
                updatedAt: true,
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

        if (!user) {
            throw new AppError('User not found', 404)
        }

        return user
    }

    async deleteUser(id: string) {
        await prisma.user.delete({
            where: { id },
        })
    }

    async createUser(data: CreateUserRequest, createdByUserId?: string): Promise<UserResponse> {
        const { username, email, password, roleIds } = data

        // Check if email already exists
        const existingEmail = await prisma.user.findUnique({
            where: { email },
        })

        if (existingEmail) {
            throw new Error('Email already exists')
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10)

        // Validate that all role IDs exist
        const existingRoles = await prisma.role.findMany({
            where: {
                id: {
                    in: roleIds, // roleIds now contains UUID strings
                },
            },
        })

        if (existingRoles.length !== roleIds.length) {
            throw new Error('One or more role IDs are invalid')
        }

        // Check if any role is 'candidate'
        const candidateRole = existingRoles.find((role) => role.name.toLowerCase() === 'candidate')

        if (candidateRole) {
            throw new Error('Role candidate cannot be assigned to user. Please create on candidate module.')
        }

        // Create user with multiple roles
        const user = await prisma.user.create({
            data: {
                username,
                email,
                password: hashedPassword,
                roles: {
                    create: roleIds.map((roleId) => ({
                        role: {
                            connect: {
                                id: roleId, // UUID string
                            },
                        },
                    })),
                },
            },
            select: {
                id: true,
                username: true,
                email: true,
                countLogin: true,
                lastLogin: true,
                logDate: true,
                deviceId: true,
                isBanned: true,
                status: true,
                emailVerificationExpires: true,
                emailVerificationToken: true,
                passwordResetExpires: true,
                passwordResetToken: true,
                emailVerified: true,
                createdAt: true,
                updatedAt: true,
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

        // Transform roles menjadi array sederhana
        const transformedUser: UserResponse = {
            ...user,
            roles: user.roles.map((userRole) => ({
                id: userRole.role.id,
                name: userRole.role.name,
            })),
        }

        await LogService.created_log({
            userId: createdByUserId,
            model: 'user',
            activity: `User created: ${username} (${email}) with roles: ${existingRoles.map((r) => r.name).join(', ')}`,
            url: '/api/users',
        })

        return transformedUser
    }

    async updateUser(id: string, data: UpdateUserRequest, updatedByUserId?: string): Promise<UserResponse> {
        const { username, email, password, roleIds } = data

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { id },
            include: {
                roles: {
                    include: {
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

        if (!existingUser) {
            throw new Error('User not found')
        }

        // Check for unique constraints if updating email
        if (email && email !== existingUser.email) {
            const existingEmail = await prisma.user.findUnique({
                where: { email },
            })
            if (existingEmail) {
                throw new Error('Email already exists')
            }
        }

        // Prepare update data
        const updateData: any = {}
        if (username) updateData.username = username
        if (email) updateData.email = email
        if (password) {
            updateData.password = await bcrypt.hash(password, 10)
        }

        // Validate roles if provided
        let validatedRoles: any[] = []
        if (roleIds && roleIds.length > 0) {
            const existingRoles = await prisma.role.findMany({
                where: {
                    id: {
                        in: roleIds,
                    },
                },
            })

            if (existingRoles.length !== roleIds.length) {
                throw new Error('One or more role IDs are invalid')
            }

            // Check if any role is 'candidate'
            const candidateRole = existingRoles.find((role) => role.name.toLowerCase() === 'candidate')
            if (candidateRole) {
                throw new Error('Role candidate cannot be assigned to user. Please create on candidate module.')
            }

            validatedRoles = existingRoles
        }

        // Update user with transaction
        const updatedUser = await prisma.$transaction(async (tx) => {
            // Update basic user data
            const user = await tx.user.update({
                where: { id },
                data: updateData,
            })

            // Update roles if provided
            if (roleIds && roleIds.length > 0) {
                // Delete existing user roles
                await tx.user_roles.deleteMany({
                    where: { userId: id },
                })

                // Create new user roles
                await tx.user_roles.createMany({
                    data: roleIds.map((roleId) => ({
                        userId: id,
                        roleId: roleId,
                    })),
                })
            }

            // Get updated user with roles
            return await tx.user.findUnique({
                where: { id },
                select: {
                    id: true,
                    username: true,
                    email: true,
                    countLogin: true,
                    lastLogin: true,
                    logDate: true,
                    deviceId: true,
                    isBanned: true,
                    status: true,
                    emailVerificationExpires: true,
                    emailVerificationToken: true,
                    passwordResetExpires: true,
                    passwordResetToken: true,
                    emailVerified: true,
                    createdAt: true,
                    updatedAt: true,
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
        })

        if (!updatedUser) {
            throw new Error('Failed to update user')
        }

        // Log the user update activity
        try {
            const changes = []
            if (username) changes.push(`username: ${username}`)
            if (email) changes.push(`email: ${email}`)
            if (password) changes.push('password updated')
            if (roleIds) changes.push(`roles: ${validatedRoles.map((r) => r.name).join(', ')}`)

            await LogService.updated_log({
                userId: updatedByUserId,
                model: 'user',
                activity: `User updated (${existingUser.username}): ${changes.join(', ')}`,
                url: `/api/users/${id}`,
            })
        } catch (logError) {
            // Log error but don't fail the user update
            console.error('Failed to log user update:', logError)
        }

        // Transform roles to simple array
        const transformedUser: UserResponse = {
            ...updatedUser,
            roles: updatedUser.roles.map((userRole) => ({
                id: userRole.role.id,
                name: userRole.role.name,
            })),
        }

        return transformedUser
    }
}
