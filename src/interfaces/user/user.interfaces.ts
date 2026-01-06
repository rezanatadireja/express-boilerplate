export interface CreateUserRequest {
    username: string
    email: string
    password: string
    roleIds: string[] // Array of role IDs
}

export interface UpdateUserRequest {
    username?: string
    email?: string
    password?: string
    roleIds?: string[] // Array of role IDs (optional)
}

export interface UserResponse {
    id: number
    username: string
    email: string
    countLogin: number
    lastLogin: Date | null
    logDate: Date | null
    deviceId: string | null
    isBanned: boolean
    status: string
    emailVerificationExpires: Date | null
    emailVerificationToken: string | null
    passwordResetExpires: Date | null
    passwordResetToken: string | null
    emailVerified: boolean
    createdAt: Date
    updatedAt: Date
    roles: RoleInfo[]
}

export interface RoleInfo {
    id: number
    name: string
}
