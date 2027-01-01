import { createContext, useContext } from 'react'
import type { AuthenticatedUser } from '../services/api'
import type { PermissionMatrix, PermissionModule, UserProfile } from './permissions'

export type { PermissionMatrix, PermissionModule, UserProfile }

export interface UserSession {
  activeProfile: UserProfile | null
  activeProfileOnlyOwn: boolean
  userName: string
  usuario: AuthenticatedUser | null
  isAuthenticated: boolean
  isSimulating: boolean
  simulationProfile: UserProfile | null
  simulationError: string | null
  can(module: PermissionModule, minimumLevel?: number): boolean
  simulate(profile: UserProfile, permissoes: PermissionMatrix, somenteProprios: boolean): void
  stopSimulation(): void
  login(user: AuthenticatedUser): void
  logout(): void
}

export const UserRoleContext = createContext<UserSession | null>(null)

export function useUserRole() {
  const session = useContext(UserRoleContext)
  if (!session) throw new Error('useUserRole precisa estar dentro de UserRoleProvider')
  return session
}
