export interface SignupRequest {
    email: string
    first_name: string
    middle_name: string
    last_name: string
    password: string
    nik: string // identity_number
    mobilePhoneNumber?: string
}

export interface SignupResponse {
    id: string
    email: string
    username: string
    nik: string
    mobilePhoneNumber?: string
    createdAt: Date
}
