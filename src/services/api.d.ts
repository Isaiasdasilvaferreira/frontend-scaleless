export interface AuthUser {
  id: string
  email: string
  displayName: string | null
  emailConfirmedAt: string | null
}

export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

export interface RegisterPayload {
  fullName: string
  email: string
  password: string
}

export interface LoginPayload {
  email: string
  password: string
}

export const api: {
  auth: {
    register(payload: RegisterPayload): Promise<ApiResponse<{
      user: AuthUser
      requiresEmailConfirmation: boolean
    }>>
    login(payload: LoginPayload): Promise<ApiResponse<{
      user: AuthUser
    }>>
    me(): Promise<ApiResponse<{
      user: AuthUser
    }>>
    refresh(): Promise<ApiResponse<{
      user: AuthUser
    }>>
    logout(): Promise<ApiResponse<{ loggedOut: boolean }>>
  }
}