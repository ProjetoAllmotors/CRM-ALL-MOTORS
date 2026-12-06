import { useMemo, useState, type ReactNode } from 'react'
import { UserRoleContext, type UserRole, type UserSession } from './userRoleStore'
import { getUsuarioAtual, logout as logoutUser } from './authService'

export function UserRoleProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(getUsuarioAtual)
  const role: UserRole = user?.perfil === 'ADMIN' ? 'admin' : 'seller'

  const session = useMemo<UserSession>(() => ({
    role,
    userName: user?.nome ?? '',
    usuario: user,
    isAuthenticated: user !== null,
    login(nextUser) {
      setUser(nextUser)
    },
    logout() {
      logoutUser()
      setUser(null)
    },
  }), [role, user])

  return <UserRoleContext.Provider value={session}>{children}</UserRoleContext.Provider>
}

