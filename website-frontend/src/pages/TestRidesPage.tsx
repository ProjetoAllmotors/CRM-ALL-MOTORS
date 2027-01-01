import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useQuickActions } from '../components/features/useQuickActions'
import { useUserRole } from '../auth/userRoleStore'
import { useDateFilter } from '../components/layout/DateFilterContext'
import { ApiError } from '../services/api'
import { crmQueryKeys, crmService } from '../services/crmService'

const rideStatuses = {
  AGENDADO: 'Agendado',
  REALIZADO: 'Realizado',
  CANCELADO: 'Cancelado',
  NO_SHOW: 'Não compareceu',
}

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function TestRidesPage() {
  const [activeTab, setActiveTab] = useState<'agenda' | 'frota'>('agenda')
  const { openTestRide } = useQuickActions()
  const { activeProfileOnlyOwn } = useUserRole()
  const { selectedDate } = useDateFilter()
  const ridesQuery = useQuery({ queryKey: crmQueryKeys.testRides, queryFn: crmService.listarTestRides })
  const catalogQuery = useQuery({ queryKey: crmQueryKeys.catalogo, queryFn: crmService.listarCatalogo })
  const rides = ridesQuery.data ?? []
  const vehicles = catalogQuery.data ?? []
  const visibleRides = rides
    .filter((ride) => ride.dataAgendada.slice(0, 10) === selectedDate)
    .sort((left, right) => left.dataAgendada.localeCompare(right.dataAgendada))
  const selectedDateLabel = new Date(`${selectedDate}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  const capitalizedDateLabel = selectedDateLabel.charAt(0).toUpperCase() + selectedDateLabel.slice(1)

  return (
    <div className="mx-auto max-w-[1152px]">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Test-Rides &amp; catálogo</h1>
          <p className="mt-1 text-sm text-slate-400">{activeProfileOnlyOwn ? 'Sua agenda de test rides e veículos disponíveis.' : 'Agenda e veículos disponíveis.'}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={openTestRide} className="flex h-[38px] items-center justify-center gap-2 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition-colors hover:bg-brand-700">
            <CalendarDays className="h-4 w-4" />Agendar Test-Ride
          </button>
        </div>
      </div>

      <div className="mb-5 mt-7 flex flex-wrap items-center gap-3">
        <span className="rounded-md border border-slate-200 bg-slate-100 px-3 py-2 text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">Data: {selectedDate}</span>
        <div className="ml-auto flex rounded-lg bg-elevated p-1" role="tablist" aria-label="Visualização de Test-Rides">
          <button type="button" role="tab" aria-selected={activeTab === 'agenda'} onClick={() => setActiveTab('agenda')} className={`rounded-md px-3 py-1.5 text-[10px] ${activeTab === 'agenda' ? 'border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-400'}`}>Agenda</button>
          <button type="button" role="tab" aria-selected={activeTab === 'frota'} onClick={() => setActiveTab('frota')} className={`rounded-md px-3 py-1.5 text-[10px] ${activeTab === 'frota' ? 'border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-400'}`}>Veículos</button>
        </div>
      </div>

      <section className={`grid gap-5 ${activeTab === 'frota' ? 'xl:grid-cols-1' : 'xl:grid-cols-[minmax(0,740px)_minmax(300px,1fr)]'}`}>
        {activeTab === 'agenda' && (
          <article className="rounded-xl bg-elevated p-5 sm:p-6">
            <h2 className="text-base font-semibold">{capitalizedDateLabel}</h2>
            <p className="mt-1 text-[11px] text-slate-400">{ridesQuery.isLoading ? 'Carregando agenda...' : `${visibleRides.length} agendamentos`}</p>
            {ridesQuery.isError ? (
              <p role="alert" className="mt-5 text-sm text-rose-300">{ridesQuery.error instanceof ApiError ? ridesQuery.error.message : 'Não foi possível carregar a agenda.'}</p>
            ) : (
              <div className="mt-6 space-y-4">
                {visibleRides.map((ride) => {
                  const time = ride.dataAgendada.slice(11, 16)
                  return (
                    <div key={ride.id} className="grid grid-cols-[52px_minmax(0,1fr)] items-start gap-3">
                      <span className="pt-3 text-xs text-slate-400">{time}</span>
                      <article className={`rounded-lg border-l-[3px] ${ride.status === 'AGENDADO' ? 'border-brand-500' : 'border-slate-500'} bg-raised p-4`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-xs font-semibold">{ride.clienteNome}</h3>
                            <p className="mt-1.5 text-[10px] text-slate-400">{ride.veiculoModelo}</p>
                          </div>
                          <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1.5 text-[9px] text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">{rideStatuses[ride.status]}</span>
                        </div>
                        {ride.observacoes && <p className="mt-3 text-[10px] text-slate-400">{ride.observacoes}</p>}
                      </article>
                    </div>
                  )
                })}
                {!ridesQuery.isLoading && visibleRides.length === 0 && <p className="py-8 text-center text-sm text-slate-400">Não há test rides agendados para esta data.</p>}
              </div>
            )}
            <p className="mt-7 text-[10px] text-slate-400">Consulte disponibilidade e documentação antes de liberar o veículo.</p>
          </article>
        )}

        <article className="rounded-xl bg-elevated p-5 sm:p-6">
          <h2 className="text-base font-semibold">Veículos disponíveis</h2>
          <p className="mt-1 text-[11px] text-slate-400">Estoque ativo do catálogo</p>
          {catalogQuery.isError ? (
            <p role="alert" className="mt-5 text-sm text-rose-300">{catalogQuery.error instanceof ApiError ? catalogQuery.error.message : 'Não foi possível carregar os veículos.'}</p>
          ) : (
            <div className="mt-7 space-y-5">
              {vehicles.map((vehicle) => (
                <div key={vehicle.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xs font-semibold">{vehicle.modelo}</h3>
                      <p className="mt-2 text-[10px] text-slate-400">{vehicle.categoria} · {vehicle.autonomiaKm} km · {vehicle.velocidadeMaxKmh} km/h</p>
                    </div>
                    <span className="text-right text-[10px] text-slate-300">{vehicle.estoqueDisponivel} em estoque<br />{currency.format(vehicle.precoSugerido)}</span>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-[#334155]">
                    <div className={`h-full rounded-full ${vehicle.estoqueDisponivel > 0 ? 'bg-success' : 'bg-warning'}`} style={{ width: `${Math.min(100, vehicle.estoqueDisponivel * 10)}%` }} />
                  </div>
                  <p className={`mt-2 text-[10px] ${vehicle.estoqueDisponivel > 0 ? 'text-emerald-300' : 'text-warning'}`}>{vehicle.ativo && vehicle.estoqueDisponivel > 0 ? 'Disponível' : 'Indisponível'}</p>
                </div>
              ))}
              {catalogQuery.isLoading && <p role="status" className="text-sm text-slate-300">Carregando veículos...</p>}
              {catalogQuery.isSuccess && vehicles.length === 0 && <p className="py-8 text-center text-sm text-slate-400">Não há veículos ativos no catálogo.</p>}
            </div>
          )}
        </article>
      </section>

      <div className="mt-5 flex items-center gap-2 rounded-md bg-[#142E4A] px-3 py-2 text-[10px] text-warning">
        <CalendarDays className="h-3 w-3 shrink-0" />
        Atenção: valide a documentação exigida para a categoria antes do test ride.
      </div>
    </div>
  )
}
