import { DEMO_USER, handleDemoRequest } from '../mocks/demoBackend'
import { USER_PROFILES, type PermissionMatrix, type UserProfile } from '../auth/permissions'

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1').replace(/\/+$/, '')

export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true'
export const AUTH_TOKEN_KEY = 'allmotors_token'
export const AUTH_USER_KEY = 'allmotors_user'
const DEMO_LOGGED_OUT_KEY = 'allmotors_demo_logged_out'

let simulationReadOnly = false

export type { PermissionMatrix, UserProfile }

export interface AuthenticatedUser {
  id: number
  nome: string
  email: string
  perfil: UserProfile
  somenteProprios?: boolean
  permissoes?: PermissionMatrix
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

export function setSimulationReadOnly(enabled: boolean) {
  simulationReadOnly = enabled
}

export function readStoredUser(): AuthenticatedUser | null {
  if (IS_DEMO_MODE) {
    const loggedOut = window.sessionStorage?.getItem(DEMO_LOGGED_OUT_KEY) === 'true'
    return loggedOut ? null : DEMO_USER
  }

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
      && typeof user.perfil === 'string'
    ) {
      const perfil = user.perfil === 'FUNCIONARIO'
        ? 'CONSULTOR'
        : USER_PROFILES.find((profile) => profile === user.perfil)
      if (perfil) return { ...user, perfil } as AuthenticatedUser
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
  }

  clearAuthSession()
  return null
}

export function storeAuthSession(token: string, user: AuthenticatedUser) {
  if (IS_DEMO_MODE) {
    window.sessionStorage?.removeItem(DEMO_LOGGED_OUT_KEY)
  }
  window.sessionStorage.setItem(AUTH_TOKEN_KEY, token)
  window.sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  window.localStorage.removeItem('crm-user-role')
}

export function clearAuthSession() {
  if (IS_DEMO_MODE) {
    window.sessionStorage?.setItem(DEMO_LOGGED_OUT_KEY, 'true')
  }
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
  const method = (options.method ?? 'GET').toUpperCase()
  if (simulationReadOnly && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    throw new ApiError(403, 'A simulação Ver como é somente para visualização.')
  }

  if (IS_DEMO_MODE) {
    return handleDemoRequest<T>(endpoint, options)
  }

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
    window.location.href = `${import.meta.env.BASE_URL}login`
    throw new ApiError(401, 'Sessão expirada. Entre novamente.')
  }

  if (!response.ok) {
    throw new ApiError(response.status, await errorMessage(response))
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}