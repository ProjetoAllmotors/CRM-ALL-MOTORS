import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { UserRoleContext, type UserSession } from './userRoleStore'
import { atualizarUsuarioAtual, getUsuarioAtual, logout as logoutUser } from './authService'
import { setSimulationReadOnly, type AuthenticatedUser } from '../services/api'
import type { PermissionMatrix, UserProfile } from './permissions'

export function UserRoleProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState(getUsuarioAtual)
  const [simulationProfile, setSimulationProfile] = useState<UserProfile | null>(null)
  const [simulationPermissions, setSimulationPermissions] = useState<PermissionMatrix | null>(null)
  const [simulationOwnOnly, setSimulationOwnOnly] = useState(false)
  const [simulationError, setSimulationError] = useState<string | null>(null)

  useEffect(() => {
    if (!user || user.permissoes) return
    let active = true
    void atualizarUsuarioAtual()
      .then((usuario) => {
        if (active) setUser(usuario)
      })
      .catch((error: unknown) => {
        if (active) {
          setSimulationError(error instanceof Error ? error.message : 'Não foi possível carregar as permissões.')
        }
      })
    return () => {
      active = false
    }
  }, [user])

  useEffect(() => () => setSimulationReadOnly(false), [])

  function simulate(profile: UserProfile, permissoes: PermissionMatrix, somenteProprios: boolean) {
    if (user?.perfil !== 'ADMIN') throw new Error('Somente ADMIN pode usar a simulação Ver como.')
    setSimulationReadOnly(true)
    setSimulationProfile(profile)
    setSimulationPermissions(permissoes)
    setSimulationOwnOnly(somenteProprios)
    setSimulationError(null)
  }

  function stopSimulation() {
    setSimulationReadOnly(false)
    setSimulationProfile(null)
    setSimulationPermissions(null)
    setSimulationOwnOnly(false)
  }

  const activeProfile = simulationProfile ?? user?.perfil ?? null
  const activeProfileOnlyOwn = simulationProfile !== null
    ? simulationOwnOnly
    : user?.somenteProprios ?? false

  const session = useMemo<UserSession>(() => ({
    activeProfile,
    activeProfileOnlyOwn,
    userName: user?.nome ?? '',
    usuario: user,
    isAuthenticated: user !== null,
    isSimulating: simulationProfile !== null,
    simulationProfile,
    simulationError,
    can(module, minimumLevel = 1) {
      if (activeProfile === null || activeProfile === 'PENDENTE') return false
      const permissions = simulationProfile ? simulationPermissions : user?.permissoes
      return (permissions?.[module] ?? 0) >= minimumLevel
    },
    simulate,
    stopSimulation,
    login(nextUser: AuthenticatedUser) {
      setSimulationReadOnly(false)
      setSimulationProfile(null)
      setSimulationPermissions(null)
      setSimulationOwnOnly(false)
      setSimulationError(null)
      setUser(nextUser)
    },
    logout() {
      logoutUser()
      setSimulationReadOnly(false)
      setSimulationProfile(null)
      setSimulationPermissions(null)
      setSimulationOwnOnly(false)
      setUser(null)
    },
  }), [activeProfile, activeProfileOnlyOwn, simulationPermissions, simulationProfile, simulationError, user])

  return <UserRoleContext.Provider value={session}>{children}</UserRoleContext.Provider>
}

