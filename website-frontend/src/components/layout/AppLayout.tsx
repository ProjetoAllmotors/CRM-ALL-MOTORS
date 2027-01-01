import { useEffect, useState } from 'react'
import { Bell, CalendarDays, ChevronDown, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun, X } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { navigationItems } from '../../data/navigation'
import { useQuickActions } from '../features/useQuickActions'
import { useUserRole } from '../../auth/userRoleStore'
import { DateFilterContext } from './DateFilterContext'
import { USER_PROFILES, PROFILE_LABELS, type ProfilePermissionsDTO } from '../../auth/permissions'
import { crmService } from '../../services/crmService'

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarVisible, setSidebarVisible] = useState(() => (
    window.localStorage.getItem('crm-sidebar-visible') !== 'false'
  ))
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (window.localStorage.getItem('crm-theme-explicit') !== 'true') return 'light'
    return window.localStorage.getItem('crm-theme') === 'dark' ? 'dark' : 'light'
  })
  const [selectedDate, setSelectedDate] = useState(() => (
    window.localStorage.getItem('crm-selected-date') || localDateToday()
  ))
  const { region, openRegionFilter, openGlobalSearch } = useQuickActions()
  const {
    activeProfile,
    can,
    isSimulating,
    simulationProfile,
    simulationError,
    simulate,
    stopSimulation,
    usuario,
    userName,
    logout: logoutSession,
  } = useUserRole()
  const [profiles, setProfiles] = useState<ProfilePermissionsDTO[]>([])
  const [permissionError, setPermissionError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (usuario?.perfil !== 'ADMIN') {
      setProfiles([])
      stopSimulation()
      return
    }
    let active = true
    void crmService.listarPermissoesPerfis()
      .then((nextProfiles) => {
        if (active) {
          setProfiles(nextProfiles)
          setPermissionError('')
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setPermissionError(error instanceof Error ? error.message : 'Não foi possível carregar os perfis.')
        }
      })
    return () => {
      active = false
    }
  }, [usuario?.perfil])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    window.localStorage.setItem('crm-theme-explicit', 'true')
    window.localStorage.setItem('crm-theme', nextTheme)
    setTheme(nextTheme)
  }

  function toggleSidebar() {
    const nextVisibility = !sidebarVisible
    window.localStorage.setItem('crm-sidebar-visible', String(nextVisibility))
    setSidebarVisible(nextVisibility)
  }

  return (
    <DateFilterContext.Provider value={{ selectedDate }}>
    <div data-theme={theme} className="app-shell min-h-screen bg-canvas text-ink lg:flex">
      {sidebarVisible && (
        <aside id="desktop-sidebar" className="app-sidebar fixed inset-y-0 left-0 z-30 hidden w-[248px] overflow-y-auto border-r border-white/15 bg-sidebar px-3 py-4 text-white lg:flex lg:flex-col">
          <SidebarContent />
        </aside>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="app-sidebar relative flex h-full w-[248px] flex-col overflow-y-auto border-r border-white/15 bg-sidebar px-3 py-4 text-white">
            <button
              type="button"
              aria-label="Fechar menu"
              className="absolute right-3 top-3 rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white"
              onClick={() => setMobileOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className={`min-w-0 flex-1 ${sidebarVisible ? 'lg:ml-[248px]' : 'lg:ml-0'}`}>
        <header className="sticky top-0 z-20 flex min-h-20 flex-wrap items-center gap-3 border-b border-border bg-card px-4 py-3 sm:px-6 lg:flex-nowrap lg:px-7">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarVisible ? 'Esconder menu lateral' : 'Mostrar menu lateral'}
            aria-controls="desktop-sidebar"
            aria-expanded={sidebarVisible}
            title={sidebarVisible ? 'Esconder menu lateral' : 'Mostrar menu lateral'}
            className="hidden h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg bg-soft text-mute hover:bg-slate-100 hover:text-ink lg:flex"
          >
            {sidebarVisible ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-label="Abrir menu"
            className="rounded-lg p-2 text-mute hover:bg-soft lg:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <button type="button" onClick={openRegionFilter} className="flex h-[38px] max-w-40 shrink-0 items-center gap-2 rounded-lg bg-soft px-3 text-xs text-ink hover:bg-slate-100">
            <span className="truncate">{region}</span> <ChevronDown className="h-3 w-3 shrink-0" />
          </button>
          <button type="button" onClick={openGlobalSearch} aria-label="Abrir busca global" className="flex h-[38px] min-w-40 max-w-md flex-1 items-center gap-2 rounded-lg bg-soft px-3 text-left text-mute transition-colors hover:bg-slate-100">
            <span aria-hidden="true" className="flex-1 text-xs text-mute">Buscar cliente, VIN ou modelo</span>
            <Search className="h-4 w-4 shrink-0 text-mute" />
          </button>
          <label className="relative flex h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-soft px-2.5 text-xs text-mute" title="Filtrar por data">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-mute" />
            <span className="sr-only">Filtrar por data</span>
            <input
              type="date"
              aria-label="Filtrar por data"
              value={selectedDate}
              onChange={(event) => {
                setSelectedDate(event.target.value)
                window.localStorage.setItem('crm-selected-date', event.target.value)
              }}
              style={{ colorScheme: theme }}
              className="w-[116px] bg-transparent text-[10px] text-ink focus:outline-none"
            />
          </label>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/agenda-follow-ups')}
              aria-label="Abrir agenda de follow-ups"
              className="relative flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg bg-soft text-ink hover:bg-slate-100"
              hidden={!can('TAREFAS')}
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[8px] font-bold text-ink">5</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Ativar tema ${theme === 'dark' ? 'claro' : 'escuro'}`}
              className="flex h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-soft px-2.5 text-[10px] text-ink hover:bg-slate-100"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
            <button
              type="button"
              onClick={logoutSession}
              className="flex h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-soft px-2.5 text-[10px] text-ink hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />Sair
            </button>
            {usuario?.perfil === 'ADMIN' && (
              <label className="flex h-[38px] items-center gap-1.5 rounded-md border border-dashed border-accent px-2 text-[10px] text-ink">
                <span>Ver como:</span>
                <select
                  aria-label="Ver como perfil"
                  value={simulationProfile ?? ''}
                  onChange={(event) => {
                    if (!event.target.value) {
                      stopSimulation()
                      return
                    }
                    const selected = profiles.find((profile) => profile.perfil === event.target.value)
                    if (selected) simulate(selected.perfil, selected.permissoes, selected.somenteProprios)
                  }}
                  className="max-w-32 bg-transparent font-semibold outline-none"
                >
                  <option value="">ADMIN</option>
                  {USER_PROFILES.filter((profile) => profile !== 'ADMIN').map((profile) => (
                    <option key={profile} value={profile}>{PROFILE_LABELS[profile]}</option>
                  ))}
                </select>
              </label>
            )}
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-ink">{userName}</p>
              <p className="mt-1 text-[10px] text-mute">{activeProfile ? PROFILE_LABELS[activeProfile] : ''}</p>
            </div>
            <span className="ml-2 h-2 w-2 rounded-full bg-success" aria-label="Status conectado" />
          </div>
        </header>
        <main
          className="min-h-[calc(100vh-5rem)] px-4 py-6 sm:px-6 lg:px-8 lg:py-7"
          onSubmitCapture={(event) => {
            if (isSimulating) event.preventDefault()
          }}
          onChangeCapture={(event) => {
            if (isSimulating) {
              event.preventDefault()
              event.stopPropagation()
            }
          }}
          onClickCapture={(event) => {
            if (isSimulating && event.target instanceof Element && event.target.closest('button')) {
              event.preventDefault()
              event.stopPropagation()
            }
          }}
        >
          {(isSimulating || simulationError || permissionError) && (
            <div role={isSimulating ? 'status' : 'alert'} className="mb-4 rounded-lg border border-dashed border-accent bg-soft px-4 py-2 text-xs text-ink">
              {isSimulating
                ? `SIM — visualizando como ${simulationProfile ? PROFILE_LABELS[simulationProfile] : ''}. Ações de escrita estão bloqueadas.`
                : simulationError || permissionError}
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
    </DateFilterContext.Provider>
  )
}

function localDateToday() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { can, activeProfile } = useUserRole()
  const commonItems = navigationItems.filter((item) => (
    item.module !== 'ADMIN'
    && can(item.module)
    && (!item.profiles || (activeProfile !== null && item.profiles.some((profile) => profile === activeProfile)))
  ))
  const adminItems = navigationItems.filter((item) => item.module === 'ADMIN' && can(item.module))

  return (
    <>
      <NavLink to="/dashboard" onClick={onNavigate} className="mb-5 block px-2.5">
        <span className="block font-heading text-[18px] font-bold tracking-tight text-white">ALL MOTORS</span>
        <span className="mt-1 block text-[9px] tracking-wide text-white/70">BRASIL&nbsp;&nbsp; / &nbsp;&nbsp;CRM 360°</span>
      </NavLink>
      <div className="mb-2 px-2.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-white/70">Área de trabalho</div>
      <nav aria-label="Navegação principal" className="space-y-0.5">
        {commonItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `sidebar-link flex h-9 items-center gap-2.5 rounded-md px-2.5 transition-colors ${
                isActive ? 'sidebar-active font-semibold' : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      {adminItems.length > 0 && (
        <div className="mt-3 border-t border-border pt-3">
          <div className="mb-2 px-2.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-white/70">Administração</div>
          <nav aria-label="Navegação administrativa" className="space-y-0.5">
            {adminItems.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onNavigate}
                className={({ isActive }) => `sidebar-link flex h-9 items-center gap-2.5 rounded-md px-2.5 transition-colors ${isActive ? 'sidebar-active font-semibold' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </>
  )
}
