import { api } from './api'
import { paylaloAuth } from './paylaloAuth'
import type {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  RegisterRequest,
  UserData,
} from '@/types/auth.types'

// Legacy CRM auth — mints an HS256 token signed by the .NET API. Existing
// production users authenticate this way; their bcrypt hash is in the CRM
// Users table.
export const authService = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/api/auth/login', data),

  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/api/auth/register', data),

  changePassword: (data: ChangePasswordRequest) =>
    api.post('/api/auth/change-password', data),

  me: () => api.get<UserData>('/api/auth/me'),

  resendVerification: (email: string) =>
    api.post('/api/auth/resend-verification', { email }),
}

// Paylalo auth — alternative login path. Users with a Paylalo account sign
// in here instead of using their CRM password. The .NET API accepts both
// token issuers; ICurrentUser on the server auto-onboards a CRM row if the
// email isn't already known.
export const paylaloAuthService = {
  login: async (data: LoginRequest): Promise<{ data: AuthResponse }> => {
    const { data: signIn, error } = await paylaloAuth.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })
    if (error || !signIn.session) {
      throw new Error(error?.message ?? 'Paylalo sign-in failed.')
    }
    // axios interceptor picks the Paylalo access token automatically from
    // the supabase session for subsequent requests.
    const me = await api.get<UserData>('/api/auth/me')
    return { data: { token: signIn.session.access_token, user: me.data } }
  },

  register: async (data: RegisterRequest) => {
    const { error } = await paylaloAuth.auth.signUp({
      email: data.email,
      password: data.password,
      options: { data: { first_name: data.firstName, last_name: data.lastName } },
    })
    if (error) throw new Error(error.message)
  },

  resendVerification: async (email: string) => {
    const { error } = await paylaloAuth.auth.resend({ type: 'signup', email })
    if (error) throw new Error(error.message)
  },

  changePassword: async (data: ChangePasswordRequest) => {
    const { error } = await paylaloAuth.auth.updateUser({ password: data.newPassword })
    if (error) throw new Error(error.message)
  },
}
