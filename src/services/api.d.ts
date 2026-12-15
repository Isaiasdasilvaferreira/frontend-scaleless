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

export type AgentAvailability = 'free' | 'paid'
export type AgentUsageLevel = 'beginner' | 'moderate' | 'advanced'
export type AgentStatus = 'pending_review' | 'published' | 'rejected' | 'changes_requested'

export interface CreateAgentPayload {
  name: string
  description: string
  category: string
  summary: string
  availability: AgentAvailability
  price: number | null
  capabilities: string[]
  useCases: string[]
  inputs: string[]
  outputs: string[]
  model: string
  usageLevel: AgentUsageLevel
  updateInfo: string
  integrations: string[]
  image?: File | null
}

export interface AgentRecord extends Omit<CreateAgentPayload, 'image'> {
  id: string
  imageUrl: string | null
  status: AgentStatus
  createdAt: string
  updatedAt: string
}

export const api: {
  auth: {
    register(payload: RegisterPayload): Promise<ApiResponse<{
      user: AuthUser
      session?: {
        access_token: string
        refresh_token: string
        user?: AuthUser
      } | null
      requiresEmailConfirmation: boolean
    }>>
    login(payload: LoginPayload): Promise<ApiResponse<{
      user: AuthUser
      session?: {
        access_token: string
        refresh_token: string
        user?: AuthUser
      }
    }>>
    me(): Promise<ApiResponse<{ user: AuthUser }>>
    getSession(): {
      access_token: string
      refresh_token: string
      user?: AuthUser
    } | null
    clearSession(): void
  }
  agents: {
    create(payload: CreateAgentPayload): Promise<ApiResponse<{ agent: AgentRecord }>>
    mine(): Promise<ApiResponse<{ agents: AgentRecord[] }>>
    getById(id: string): Promise<ApiResponse<{ agent: AgentRecord }>>
  }
}
