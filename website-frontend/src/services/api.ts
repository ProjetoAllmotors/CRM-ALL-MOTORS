const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1').replace(/\/+$/, '')

export const AUTH_TOKEN_KEY = 'allmotors_token'
export const AUTH_USER_KEY = 'allmotors_user'

export type UserProfile = 'ADMIN' | 'FUNCIONARIO'

export interface AuthenticatedUser {
  id: number
  nome: string
  email: string
  perfil: UserProfile
}

export interface LoginResponse {
  token: string
  tipo: string
  usuario: AuthenticatedUser
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function readStoredUser(): AuthenticatedUser | null {
  const token = window.sessionStorage?.getItem(AUTH_TOKEN_KEY)
    ?? window.localStorage?.getItem(AUTH_TOKEN_KEY)
  const rawUser = window.sessionStorage?.getItem(AUTH_USER_KEY)
    ?? window.localStorage?.getItem(AUTH_USER_KEY)
  if (!token || !rawUser) return null

  try {
    const user: unknown = JSON.parse(rawUser)
    if (
      typeof user === 'object'
      && user !== null
      && 'id' in user
      && typeof user.id === 'number'
      && 'nome' in user
      && typeof user.nome === 'string'
      && 'email' in user
      && typeof user.email === 'string'
      && 'perfil' in user
      && (user.perfil === 'ADMIN' || user.perfil === 'FUNCIONARIO')
    ) {
      return user as AuthenticatedUser
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
  }

  clearAuthSession()
  return null
}

export function storeAuthSession(token: string, user: AuthenticatedUser) {
  window.sessionStorage.setItem(AUTH_TOKEN_KEY, token)
  window.sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  window.localStorage.removeItem('crm-user-role')
}

export function clearAuthSession() {
  window.sessionStorage?.removeItem(AUTH_TOKEN_KEY)
  window.sessionStorage?.removeItem(AUTH_USER_KEY)
  window.localStorage?.removeItem(AUTH_TOKEN_KEY)
  window.localStorage?.removeItem(AUTH_USER_KEY)
  window.localStorage.removeItem('crm-user-role')
}

async function errorMessage(response: Response): Promise<string> {
  const body = await response.text()
  if (!body) return `Erro na requisição (${response.status}).`

  try {
    const parsed: unknown = JSON.parse(body)
    if (typeof parsed === 'object' && parsed !== null) {
      if ('detail' in parsed && typeof parsed.detail === 'string') return parsed.detail
      if ('mensagem' in parsed && typeof parsed.mensagem === 'string') return parsed.mensagem
      if ('message' in parsed && typeof parsed.message === 'string') return parsed.message
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
  }

  return body
}

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const path = endpoint.replace(/^\/+/, '')
  const isLoginRequest = path === 'auth/login'
  const headers = new Headers(options.headers)
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const token = window.sessionStorage?.getItem(AUTH_TOKEN_KEY)
    ?? window.localStorage?.getItem(AUTH_TOKEN_KEY)
  if (token && !isLoginRequest) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}/${path}`, {
    ...options,
    headers,
  })

  if (response.status === 401 && !isLoginRequest) {
    clearAuthSession()
    window.location.href = '/login'
    throw new ApiError(401, 'Sessão expirada. Entre novamente.')
  }

  if (!response.ok) {
    throw new ApiError(response.status, await errorMessage(response))
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
