import { api } from './api'
import type { AuthResponse, ChangePasswordRequest, LoginRequest, RegisterRequest } from '@/types/auth.types'

export const authService = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/api/auth/login', data),

  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/api/auth/register', data),

  changePassword: (data: ChangePasswordRequest) =>
    api.post('/api/auth/change-password', data),
}
