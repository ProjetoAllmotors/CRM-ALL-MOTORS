import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { QuickActionProvider } from './components/features/QuickActionProvider'
import { LoginPage } from './pages/LoginPage'
import { PipelinePage } from './pages/PipelinePage'
import { TestRidesPage } from './pages/TestRidesPage'
import { CatalogPage } from './pages/CatalogPage'
import { OmnichannelPage } from './pages/OmnichannelPage'
import { ClientsPage } from './pages/ClientsPage'
import { AutomationsPage } from './pages/AutomationsPage'
import { GenericPage } from './pages/GenericPage'
import { AftersalesPage } from './pages/AftersalesPage'
import { DeliveryPage } from './pages/DeliveryPage'
import { ClosingPage } from './pages/ClosingPage'
import { StoreSettingsPage } from './pages/StoreSettingsPage'
import { UsersPage } from './pages/UsersPage'
import { FollowupsAgendaPage } from './pages/FollowupsAgendaPage'
import { UserRoleProvider } from './auth/UserRoleContext'
import { useUserRole } from './auth/userRoleStore'
import { OrdersPage } from './pages/OrdersPage'
import { FollowupRulesPage } from './pages/FollowupRulesPage'
import { ProposalsPage } from './pages/ProposalsPage'
import { ActivityLogPage } from './pages/ActivityLogPage'
import type { PermissionModule } from './auth/permissions'

const DashboardPage = lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })))

export default function App() {
  return (
    <UserRoleProvider>
      <QuickActionProvider>
        <Suspense fallback={<div role="status" aria-live="polite" className="min-h-screen animate-pulse bg-canvas p-8 text-sm text-slate-400">Carregando tela...</div>}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<AppLayout />}>
              <Route path="/recuperar-senha" element={<GenericPage title="Recuperar senha" kind="recovery" />} />
              <Route path="/nova-senha" element={<GenericPage title="Nova senha" kind="recovery" />} />
            </Route>
            <Route element={<RequireAuthentication />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route element={<RequireModule module="INDICADORES" />}><Route path="/dashboard" element={<DashboardPage />} /></Route>
                <Route element={<RequireModule module="COMERCIAL" />}><Route path="/pipeline" element={<PipelinePage />} /></Route>
                <Route element={<RequireModule module="CONTATOS" />}><Route path="/clientes" element={<ClientsPage />} /></Route>
                <Route element={<RequireModule module="ESTOQUE" />}><Route path="/catalogo" element={<CatalogPage />} /></Route>
                <Route element={<RequireModule module="TESTDRIVE" />}><Route path="/test-rides" element={<TestRidesPage />} /></Route>
                <Route element={<RequireModule module="PEDIDOS" />}><Route path="/pedidos" element={<OrdersPage />} /></Route>
                <Route element={<RequireModule module="COMERCIAL" />}><Route path="/propostas" element={<ProposalsPage />} /></Route>
                <Route element={<RequireModule module="POSVENDA" />}><Route path="/pos-venda" element={<AftersalesPage />} /></Route>
                <Route element={<RequireModule module="COMERCIAL" />}><Route path="/encerramentos" element={<ClosingPage />} /></Route>
                <Route element={<RequireModule module="MARKETING" />}><Route path="/omnichannel" element={<OmnichannelPage />} /></Route>
                <Route element={<RequireModule module="TAREFAS" />}><Route path="/agenda-follow-ups" element={<FollowupsAgendaPage />} /></Route>
                <Route element={<RequireModule module="MARKETING" />}><Route path="/automacoes" element={<AutomationsPage />} /></Route>
                <Route element={<RequireModule module="ADMIN" />}><Route path="/configuracoes" element={<StoreSettingsPage />} /></Route>
                <Route element={<RequireModule module="ADMIN" />}>
                  <Route path="/envios" element={<DeliveryPage />} />
                  <Route path="/usuarios" element={<UsersPage />} />
                </Route>
                <Route element={<RequireModule module="TAREFAS" />}>
                  <Route path="/regras-acompanhamento" element={<FollowupRulesPage />} />
                </Route>
                <Route element={<RequireActivityAccess />}>
                  <Route path="/atividades" element={<ActivityLogPage />} />
                </Route>
                <Route path="/*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </QuickActionProvider>
    </UserRoleProvider>
  )
}

function RequireAuthentication() {
  const { isAuthenticated } = useUserRole()
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

function RequireModule({ module }: { module: PermissionModule }) {
  const { can, activeProfile } = useUserRole()
  if (can(module)) return <Outlet />
  return (
    <section role="alert" className="mx-auto mt-16 max-w-lg rounded-xl border border-border bg-card p-6 text-center text-ink">
      <h1 className="font-heading text-xl font-semibold">
        {activeProfile === 'PENDENTE' ? 'Aguardando aprovação' : 'Acesso não autorizado'}
      </h1>
      <p className="mt-2 text-sm text-mute">
        {activeProfile === 'PENDENTE'
          ? 'Seu perfil ainda não tem acesso aos módulos do CRM.'
          : 'Seu perfil não possui permissão para este módulo.'}
      </p>
    </section>
  )
}

function RequireActivityAccess() {
  const { activeProfile } = useUserRole()
  return activeProfile === 'ADMIN' || activeProfile === 'GERENTE'
    ? <Outlet />
    : <Navigate to="/dashboard" replace />
}

