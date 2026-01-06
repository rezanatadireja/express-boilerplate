import * as dotenv from 'dotenv'
dotenv.config({ path: '.env' })

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
const prisma = new PrismaClient()

async function main() {
    // Clear existing data
    await prisma.role_permissions.deleteMany({})
    await prisma.permission.deleteMany({})
    await prisma.role.deleteMany({})
    await prisma.user.deleteMany({})

    // Create permissions
    const permissions = await Promise.all([
        prisma.permission.create({
            data: { name: 'create-role', guardWeb: 'web' },
        }),
        prisma.permission.create({
            data: { name: 'read-role', guardWeb: 'web' },
        }),
        prisma.permission.create({
            data: { name: 'update-role', guardWeb: 'web' },
        }),
        prisma.permission.create({
            data: { name: 'delete-role', guardWeb: 'web' },
        }),
        prisma.permission.create({
            data: { name: 'create-permission', guardWeb: 'web' },
        }),
        prisma.permission.create({
            data: { name: 'read-permission', guardWeb: 'web' },
        }),
        prisma.permission.create({
            data: { name: 'update-permission', guardWeb: 'web' },
        }),
        prisma.permission.create({
            data: { name: 'delete-permission', guardWeb: 'web' },
        }),
    ])

    // Create superadmin role with permissions
    const superadminRole = await prisma.role.create({
        data: {
            name: 'superadmin',
            guardWeb: 'web',
            permissions: {
                create: permissions.map((permission) => ({
                    permission: { connect: { id: permission.id } },
                })),
            },
        },
    })

    // Create superadmin role with permissions
    const candidateRole = await prisma.role.create({
        data: {
            name: 'candidate',
            guardWeb: 'web',
        },
    })

    // Create development test users
    const hashedPassword = await bcrypt.hash('password', 10)

    const users = await Promise.all([
        prisma.user.create({
            data: {
                username: 'superadmin',
                email: 'superadmin@rsudcideres.id',
                password: hashedPassword,
                emailVerified: new Date(),
                roles: {
                    create: [
                        {
                            role: {
                                connect: {
                                    id: superadminRole.id,
                                },
                            },
                        },
                    ],
                },
            },
        }),
        prisma.user.create({
            data: {
                username: 'candidate',
                email: 'candidate@rsudcideres.id',
                password: hashedPassword,
                emailVerified: new Date(),
                roles: {
                    create: [
                        {
                            role: {
                                connect: {
                                    id: candidateRole.id,
                                },
                            },
                        },
                    ],
                },
            },
        }),
        prisma.user.create({
            data: {
                username: 'Jane Smith',
                email: 'jane@example.com',
                password: hashedPassword,
            },
        }),
        prisma.user.create({
            data: {
                username: 'Bob Johnson',
                email: 'bob@example.com',
                password: hashedPassword,
            },
        }),
    ])

    console.log('Development seed completed:')
    console.log('Users:', users)
    console.log('Permissions:', permissions)
    console.log('Superadmin Role:', superadminRole)
    console.log('Candidate Role:', candidateRole)
}

main()
    .catch((e) => {
        console.error('Error seeding development data:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
