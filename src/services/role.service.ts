import { PrismaClient } from '@prisma/client'
import { AppError } from '@/utils/appError'

const prisma = new PrismaClient()

export class RoleService {
    async createRole(data: { name: string; guard_web: string; permissions?: string[] }) {
        const existingRole = await prisma.role.findUnique({
            where: { name: data.name },
        })

        if (existingRole) {
            throw new AppError('Role already exists', 400)
        }

        return await prisma.role.create({
            data: {
                name: data.name,
                guardWeb: data.guard_web,
                permissions: data.permissions
                    ? {
                          create: data.permissions.map((permissionId) => ({
                              permission: { connect: { id: permissionId } },
                          })),
                      }
                    : undefined,
            },
            include: {
                permissions: {
                    include: {
                        permission: true,
                    },
                },
            },
        })
    }

    async getAllRoles(
        page = 1,
        limit = 10,
        keyword?: string,
        withPagination = true,
        orderBy = 'createdAt',
        sort: 'asc' | 'desc' = 'desc',
    ) {
        const skip = (page - 1) * limit
        const where: any = {}

        // Untuk pagination, hitung total dan setup pagination
        const total = await prisma.role.count({ where })
        const total_pages = Math.ceil(total / limit)

        // Filter berdasarkan keyword (search by name)
        if (keyword) {
            where.name = {
                contains: keyword,
                mode: 'insensitive',
            }
        }

        // Setup dynamic ordering
        const orderConfig: any = {}
        orderConfig[orderBy] = sort

        // Jika tidak menggunakan pagination, return semua data
        if (!withPagination) {
            const roles = await prisma.role.findMany({
                where,
                include: {
                    permissions: {
                        include: {
                            permission: true,
                        },
                    },
                },
                orderBy: orderConfig,
            })

            return {
                data: roles.map((role) => ({
                    id: role.id,
                    name: role.name,
                    guardWeb: role.guardWeb,
                    createdAt: role.createdAt,
                    updatedAt: role.updatedAt,
                    permissions: role.permissions.map((rp) => rp.permission),
                })),
            }
        }

        // Jika tidak ada data, return response pagination kosong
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

        // Ambil data dengan pagination - PERBAIKAN: tambahkan parameter skip
        const roles = await prisma.role.findMany({
            take: limit,
            skip: skip,
            where,
            include: {
                permissions: {
                    include: {
                        permission: true,
                    },
                },
            },
            orderBy: orderConfig,
        })

        const data = roles.map((role) => ({
            id: role.id,
            name: role.name,
            guardWeb: role.guardWeb,
            createdAt: role.createdAt,
            updatedAt: role.updatedAt,
            permissions: role.permissions.map((rp) => rp.permission),
        }))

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

    async getRoleById(id: string) {
        const role = await prisma.role.findUnique({
            where: { id },
            include: {
                permissions: {
                    include: {
                        permission: true,
                    },
                },
            },
        })

        if (!role) {
            throw new AppError('Role not found', 404)
        }

        return role
    }

    async updateRole(id: string, data: { name?: string; guard_web?: string; permissions?: string[] }) {
        const role = await prisma.role.findUnique({
            where: { id },
        })

        if (!role) {
            throw new AppError('Role not found', 404)
        }

        if (data.permissions) {
            await prisma.role_permissions.deleteMany({
                where: { roleId: id },
            })
        }

        await prisma.role.update({
            where: { id },
            data: {
                name: data.name,
                guardWeb: data.guard_web,
                permissions: data.permissions
                    ? {
                          create: data.permissions.map((permissionId) => ({
                              permission: { connect: { id: permissionId } },
                          })),
                      }
                    : undefined,
            },
            include: {
                permissions: {
                    include: {
                        permission: true,
                    },
                },
            },
        })

        return {
            message: 'Role updated successfully',
        }
    }

    async deleteRole(id: string) {
        const role = await prisma.role.findUnique({
            where: { id },
        })

        if (!role) {
            throw new AppError('Role not found', 404)
        }

        await prisma.role.delete({
            where: { id },
        })

        return {
            message: 'Role deleted successfully',
        }
    }

    /**
     * Assign permissions to a role
     * @param roleId - ID of the role
     * @param permissionIds - Array of permission IDs to assign
     * @returns Updated role with permissions
     */
    async assignPermissionsToRole(roleId: string, permissionIds: string[]) {
        // Validate role exists
        const role = await prisma.role.findUnique({
            where: { id: roleId },
        })

        if (!role) {
            throw new AppError('Role not found', 404)
        }

        // Validate all permissions exist
        const permissions = await prisma.permission.findMany({
            where: {
                id: {
                    in: permissionIds,
                },
            },
        })

        if (permissions.length !== permissionIds.length) {
            throw new AppError('One or more permissions not found', 404)
        }

        // Check for existing assignments to avoid duplicates
        const existingAssignments = await prisma.role_permissions.findMany({
            where: {
                roleId,
                permissionId: {
                    in: permissionIds,
                },
            },
        })

        const existingPermissionIds = existingAssignments.map((assignment) => assignment.permissionId)
        const newPermissionIds = permissionIds.filter((id) => !existingPermissionIds.includes(id))

        if (newPermissionIds.length === 0) {
            throw new AppError('All permissions are already assigned to this role', 400)
        }

        // Create new assignments
        await prisma.role_permissions.createMany({
            data: newPermissionIds.map((permissionId) => ({
                roleId,
                permissionId,
            })),
        })

        // Return updated role with permissions
        return await this.getRoleById(roleId)
    }

    /**
     * Update permissions for a role (replace all existing permissions)
     * @param roleId - ID of the role
     * @param permissionIds - Array of permission IDs to assign (replaces all existing)
     * @returns Updated role with permissions
     */
    async updateRolePermissions(roleId: string, permissionIds: string[]) {
        // Validate role exists
        const role = await prisma.role.findUnique({
            where: { id: roleId },
        })

        if (!role) {
            throw new AppError('Role not found', 404)
        }

        // Validate all permissions exist
        if (permissionIds.length > 0) {
            const permissions = await prisma.permission.findMany({
                where: {
                    id: {
                        in: permissionIds,
                    },
                },
            })

            if (permissions.length !== permissionIds.length) {
                throw new AppError('One or more permissions not found', 404)
            }
        }

        // Use transaction to ensure data consistency
        await prisma.$transaction(async (tx) => {
            // Delete all existing permissions for this role
            await tx.role_permissions.deleteMany({
                where: { roleId },
            })

            // Create new assignments if any
            if (permissionIds.length > 0) {
                await tx.role_permissions.createMany({
                    data: permissionIds.map((permissionId) => ({
                        roleId,
                        permissionId,
                    })),
                })
            }

            // Return updated role
            return await tx.role.findUnique({
                where: { id: roleId },
                include: {
                    permissions: {
                        include: {
                            permission: true,
                        },
                    },
                },
            })
        })

        return
    }

    /**
     * Remove specific permissions from a role
     * @param roleId - ID of the role
     * @param permissionIds - Array of permission IDs to remove
     * @returns Updated role with permissions
     */
    async removePermissionsFromRole(roleId: string, permissionIds: string[]) {
        // Validate role exists
        const role = await prisma.role.findUnique({
            where: { id: roleId },
        })

        if (!role) {
            throw new AppError('Role not found', 404)
        }

        // Check if permissions are actually assigned to this role
        const existingAssignments = await prisma.role_permissions.findMany({
            where: {
                roleId,
                permissionId: {
                    in: permissionIds,
                },
            },
        })

        if (existingAssignments.length === 0) {
            throw new AppError('None of the specified permissions are assigned to this role', 400)
        }

        // Remove the assignments
        await prisma.role_permissions.deleteMany({
            where: {
                roleId,
                permissionId: {
                    in: permissionIds,
                },
            },
        })

        // Return updated role with permissions
        return await this.getRoleById(roleId)
    }

    /**
     * Remove all permissions from a role
     * @param roleId - ID of the role
     * @returns Updated role with permissions
     */
    async removeAllPermissionsFromRole(roleId: string) {
        // Validate role exists
        const role = await prisma.role.findUnique({
            where: { id: roleId },
        })

        if (!role) {
            throw new AppError('Role not found', 404)
        }

        // Remove all assignments for this role
        await prisma.role_permissions.deleteMany({
            where: { roleId },
        })

        // Return updated role with permissions
        return await this.getRoleById(roleId)
    }

    /**
     * Get all permissions assigned to a role
     * @param roleId - ID of the role
     * @returns Array of permissions
     */
    async getRolePermissions(roleId: string) {
        const role = await prisma.role.findUnique({
            where: { id: roleId },
            include: {
                permissions: {
                    include: {
                        permission: true,
                    },
                },
            },
        })

        if (!role) {
            throw new AppError('Role not found', 404)
        }

        return role.permissions.map((rp) => rp.permission)
    }

    /**
     * Check if a role has specific permissions
     * @param roleId - ID of the role
     * @param permissionIds - Array of permission IDs to check
     * @returns Object with permission check results
     */
    async checkRolePermissions(roleId: string, permissionIds: string[]) {
        const role = await prisma.role.findUnique({
            where: { id: roleId },
        })

        if (!role) {
            throw new AppError('Role not found', 404)
        }

        const assignments = await prisma.role_permissions.findMany({
            where: {
                roleId,
                permissionId: {
                    in: permissionIds,
                },
            },
            include: {
                permission: true,
            },
        })

        const assignedPermissionIds = assignments.map((a) => a.permissionId)

        return {
            roleId,
            roleName: role.name,
            permissions: permissionIds.map((permissionId) => ({
                permissionId,
                hasPermission: assignedPermissionIds.includes(permissionId),
            })),
            assignedPermissions: assignments.map((a) => a.permission),
        }
    }
}
