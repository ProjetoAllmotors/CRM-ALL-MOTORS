import {
  IS_DEMO_MODE,
  apiFetch,
  clearAuthSession,
  readStoredUser,
  storeAuthSession,
  type AuthenticatedUser,
  type LoginResponse,
} from '../services/api'

export type UsuarioLogado = AuthenticatedUser

export async function loginRequest(email: string, senha: string): Promise<UsuarioLogado> {
  const data = await apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha }),
  })

  storeAuthSession(data.token, data.usuario)
  return data.usuario
}

export function logout(): void {
  clearAuthSession()
  if (IS_DEMO_MODE) {
    window.location.hash = '#/login'
    return
  }
  window.location.href = `${import.meta.env.BASE_URL}login`
}

export function getUsuarioAtual(): UsuarioLogado | null {
  return readStoredUser()
}