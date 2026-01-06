import { PrismaClient } from '@prisma/client'
import { AppError } from '@/utils/appError'

const prisma = new PrismaClient()

export class PermissionService {
    async createPermission(data: { name: string; guard_web: string; roles?: string[] }) {
        const existingPermission = await prisma.permission.findUnique({
            where: { name: data.name },
        })

        if (existingPermission) {
            throw new AppError('Permission already exists', 400)
        }

        return await prisma.permission.create({
            data: {
                name: data.name,
                guardWeb: data.guard_web,
                roles: data.roles
                    ? {
                          create: data.roles.map((roleId) => ({
                              role: { connect: { id: roleId } },
                          })),
                      }
                    : undefined,
            },
            include: {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        })
    }

    async getAllPermissions() {
        return await prisma.permission.findMany()
    }

    async getPermissionById(id: string) {
        const permission = await prisma.permission.findUnique({
            where: { id },
            include: {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        })

        if (!permission) {
            throw new AppError('Permission not found', 404)
        }

        return permission
    }

    async updatePermission(id: string, data: { name?: string; guard_web?: string; roles?: string[] }) {
        const permission = await prisma.permission.findUnique({
            where: { id },
        })

        if (!permission) {
            throw new AppError('Permission not found', 404)
        }

        if (data.roles) {
            await prisma.role_permissions.deleteMany({
                where: { permissionId: id },
            })
        }

        return await prisma.permission.update({
            where: { id },
            data: {
                name: data.name,
                guardWeb: data.guard_web,
                roles: data.roles
                    ? {
                          create: data.roles.map((roleId) => ({
                              role: { connect: { id: roleId } },
                          })),
                      }
                    : undefined,
            },
            include: {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        })
    }

    async deletePermission(id: string) {
        const permission = await prisma.permission.findUnique({
            where: { id },
        })

        if (!permission) {
            throw new AppError('Permission not found', 404)
        }

        return await prisma.permission.delete({
            where: { id },
        })
    }

    /**
     * Generate default permissions for a module (create, read, update, delete, print, upload, download, void)
     * Automatically assigns all permissions to superadmin role
     * @param moduleName - Name of the module (e.g., 'user', 'product')
     * @param additionalRoles - Optional array of additional role IDs to assign permissions to
     * @returns Array of created permissions
     */
    async generatePermissions(moduleName: string, additionalRoles?: string[]) {
        const defaultActions = ['create', 'read', 'update', 'delete', 'print', 'upload', 'download', 'void']
        const createdPermissions = []

        // Find superadmin role
        const superadminRole = await prisma.role.findFirst({
            where: { name: 'superadmin' },
        })

        if (!superadminRole) {
            throw new AppError('Superadmin role not found. Please ensure superadmin role exists.', 404)
        }

        // Combine superadmin role with additional roles
        const allRoles = additionalRoles ? [superadminRole.id, ...additionalRoles] : [superadminRole.id]

        for (const action of defaultActions) {
            const permissionName = `${action}-${moduleName}`
            const guardWeb = `${moduleName}.${action}`

            try {
                // Check if permission already exists
                const existingPermission = await prisma.permission.findUnique({
                    where: { name: permissionName },
                })

                if (existingPermission) {
                    console.log(`Permission ${permissionName} already exists, skipping...`)
                    continue
                }

                // Create new permission with superadmin and additional roles
                const permission = await prisma.permission.create({
                    data: {
                        name: permissionName,
                        guardWeb: guardWeb,
                        roles: {
                            create: allRoles.map((roleId) => ({
                                role: { connect: { id: roleId } },
                            })),
                        },
                    },
                    include: {
                        roles: {
                            include: {
                                role: true,
                            },
                        },
                    },
                })

                createdPermissions.push(permission)
                console.log(
                    `Created permission: ${permissionName} (assigned to superadmin + ${additionalRoles?.length || 0} additional roles)`,
                )
            } catch (error) {
                console.error(`Error creating permission ${permissionName}:`, error)
                throw new AppError(`Failed to create permission ${permissionName}`, 500)
            }
        }

        return {
            moduleName,
            createdCount: createdPermissions.length,
            permissions: createdPermissions,
            assignedToSuperadmin: true,
            additionalRolesCount: additionalRoles?.length || 0,
        }
    }

    /**
     * Generate permissions for multiple modules at once
     * All permissions will be automatically assigned to superadmin role
     * @param moduleNames - Array of module names
     * @param additionalRoles - Optional array of additional role IDs to assign permissions to
     * @returns Object with results for each module
     */
    async generateMultipleModulePermissions(moduleNames: string[], additionalRoles?: string[]) {
        const results = []

        for (const moduleName of moduleNames) {
            try {
                const result = await this.generatePermissions(moduleName, additionalRoles)
                results.push(result)
            } catch (error) {
                console.error(`Error generating permissions for module ${moduleName}:`, error)
                results.push({
                    moduleName,
                    error: error instanceof Error ? error.message : 'Unknown error occurred',
                    createdCount: 0,
                    permissions: [],
                    assignedToSuperadmin: false,
                    additionalRolesCount: 0,
                })
            }
        }

        return results
    }
}
