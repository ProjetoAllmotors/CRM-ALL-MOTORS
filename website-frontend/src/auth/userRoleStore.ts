import { createContext, useContext } from 'react'
import type { AuthenticatedUser } from '../services/api'

export type UserRole = 'admin' | 'seller'

export interface UserSession {
  role: UserRole
  userName: string
  usuario: AuthenticatedUser | null
  isAuthenticated: boolean
  login(user: AuthenticatedUser): void
  logout(): void
}

export const UserRoleContext = createContext<UserSession | null>(null)

export function useUserRole() {
  const session = useContext(UserRoleContext)
  if (!session) throw new Error('useUserRole precisa estar dentro de UserRoleProvider')
  return session
}
