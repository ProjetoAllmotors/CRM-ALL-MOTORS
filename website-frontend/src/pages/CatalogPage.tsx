import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { ModalShell } from '../components/features/ModalShell'
import { QuickActionButtons } from '../components/features/QuickActionButtons'
import { SimulatorDialog } from '../components/features/SimulatorDialog'
import { TestRideDialog } from '../components/features/TestRideDialog'
import { useQuickActions } from '../components/features/useQuickActions'
import { ApiError } from '../services/api'
import type { CatalogoVeiculoDTO } from '../services/crmService'
import { crmQueryKeys, crmService } from '../services/crmService'
import { asset } from '../utils/asset'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function CatalogPage() {
  const { openSimulator } = useQuickActions()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [selectedModel, setSelectedModel] = useState<CatalogoVeiculoDTO | null>(null)
  const [dialogVehicle, setDialogVehicle] = useState<{ type: 'simulator' | 'testRide'; vehicleId: string } | null>(null)
  const catalogQuery = useQuery({ queryKey: crmQueryKeys.catalogo, queryFn: crmService.listarCatalogo })
  const models = catalogQuery.data ?? []
  const categories = [...new Set(models.map((model) => model.categoria))]
  const visibleModels = models.filter((model) => {
    const matchesSearch = model.modelo.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (!category || model.categoria === category)
  })
  const featuredModel = models[0]

  return (
    <div className="mx-auto max-w-[1152px]">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Catálogo de veículos</h1>
          <p className="mt-1 text-sm text-slate-400">Modelos, especificações e estoque disponíveis na API.</p>
        </div>
        <QuickActionButtons />
      </div>

      {catalogQuery.isLoading ? (
        <p role="status" className="mt-7 rounded-xl bg-elevated p-8 text-center text-sm text-slate-300">Carregando catálogo...</p>
      ) : catalogQuery.isError ? (
        <p role="alert" className="mt-7 rounded-xl bg-elevated p-8 text-center text-sm text-rose-300">
          {catalogQuery.error instanceof ApiError ? catalogQuery.error.message : 'Não foi possível carregar o catálogo.'}
        </p>
      ) : (
        <>
          {featuredModel && (
            <section className="mt-7 grid gap-5 rounded-xl bg-elevated p-5 sm:grid-cols-[148px_minmax(0,1fr)_215px] sm:items-center">
              <img src={asset('images/aima-k1-may.png')} alt="" className="h-40 w-full rounded-md object-cover sm:h-[148px]" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#66A5FF]">Destaque do catálogo</p>
                <h2 className="mt-2 font-heading text-2xl font-semibold">{featuredModel.modelo}</h2>
                <p className="mt-1 text-xs text-slate-400">{featuredModel.categoria} · autonomia de {featuredModel.autonomiaKm} km · até {featuredModel.velocidadeMaxKmh} km/h</p>
                <p className="mt-3 text-[10px] text-slate-300">{featuredModel.estoqueDisponivel} unidades em estoque</p>
              </div>
              <div className="flex flex-col gap-3 sm:items-stretch">
                <div>
                  <p className="text-2xl font-semibold">{currency.format(featuredModel.precoSugerido)}</p>
                  <p className="mt-1 text-[10px] text-slate-400">Preço sugerido</p>
                </div>
                <button type="button" onClick={openSimulator} className="rounded-md bg-raised px-3 py-2 text-left text-[10px] hover:bg-slate-700">Simular proposta →</button>
              </div>
            </section>
          )}

          <section className="mt-5 rounded-xl bg-elevated p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <h2 className="text-base font-semibold">Portfólio</h2>
                <p className="mt-1 text-[11px] text-slate-400">{models.length} veículos ativos</p>
              </div>
              <label className="flex h-9 items-center gap-2 rounded-md bg-[#172B49] px-3">
                <span className="sr-only">Filtrar modelo</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar modelo" className="h-full w-28 bg-transparent text-[10px] placeholder:text-slate-400 focus:outline-none" />
                <span className="h-5 w-px bg-[#26354D]" aria-hidden="true" />
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="h-full max-w-40 cursor-pointer appearance-none bg-transparent pr-1 text-[10px] text-[#8AB9FF] focus:outline-none"
                  aria-label="Filtrar por categoria"
                >
                  <option className="bg-elevated" value="">Todas as categorias</option>
                  {categories.map((item) => <option className="bg-elevated" key={item} value={item}>{item}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[700px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr className="text-[9px] uppercase text-slate-400">
                    {['Modelo', 'Categoria', 'Autonomia', 'Velocidade máxima', 'Estoque', 'Preço sugerido'].map((column) => <th key={column} className="px-3 py-2 font-medium">{column}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {visibleModels.map((model) => (
                    <tr
                      key={model.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedModel(model)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          setSelectedModel(model)
                        }
                      }}
                      className="cursor-pointer text-[10px] even:bg-[#152238] transition-colors hover:bg-white/5"
                    >
                      <td className="rounded-l px-3 py-3 font-medium">{model.modelo}</td>
                      <td className="px-3 py-3">{model.categoria}</td>
                      <td className="px-3 py-3">{model.autonomiaKm} km</td>
                      <td className="px-3 py-3">{model.velocidadeMaxKmh} km/h</td>
                      <td className="px-3 py-3">{model.estoqueDisponivel}</td>
                      <td className="rounded-r px-3 py-3">{currency.format(model.precoSugerido)}</td>
                    </tr>
                  ))}
                  {visibleModels.length === 0 && (
                    <tr><td colSpan={6} className="py-12 text-center text-xs text-slate-400">{models.length ? 'Nenhum modelo encontrado para os filtros selecionados.' : 'Nenhum veículo ativo no catálogo.'}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
      <p className="mt-5 text-[10px] leading-relaxed text-slate-400">A classificação e as exigências de circulação devem ser confirmadas conforme especificações e regras locais.</p>
      {selectedModel && (
        <ModalShell
          title={selectedModel.modelo}
          description="Ficha técnica e informações de circulação"
          onClose={() => setSelectedModel(null)}
          size="large"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-[9px] font-semibold text-blue-700 dark:bg-[#12305B] dark:text-[#8AB9FF]">{selectedModel.categoria}</span>
            <span className={`rounded-full border px-3 py-1 text-[9px] font-semibold ${selectedModel.estoqueDisponivel > 0 ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'}`}>
              {selectedModel.estoqueDisponivel > 0 ? `${selectedModel.estoqueDisponivel} em estoque` : 'Sem estoque'}
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ['Motor', selectedModel.motor || 'Não informado'],
              ['Velocidade máxima', `${selectedModel.velocidadeMaxKmh} km/h`],
              ['Autonomia', `até ${selectedModel.autonomiaKm} km`],
              ['Bateria', selectedModel.bateria || 'Não informada'],
              ['Preço sugerido', currency.format(selectedModel.precoSugerido)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-border dark:bg-[#11203A]">
                <p className="text-[9px] uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{value}</p>
              </div>
            ))}
          </div>

          {selectedModel.observacoes && (
            <div className="mt-4 rounded-lg border border-amber-700/40 bg-amber-950/30 p-4">
              <p className="text-[9px] font-bold uppercase tracking-wide text-amber-300">Observações e regras de circulação</p>
              <p className="mt-2 text-[11px] leading-relaxed text-amber-100/90">{selectedModel.observacoes}</p>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={selectedModel.estoqueDisponivel <= 0}
              onClick={() => {
                setDialogVehicle({ type: 'simulator', vehicleId: selectedModel.id })
                setSelectedModel(null)
              }}
              className="h-10 flex-1 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Simular Proposta
            </button>
            <button
              type="button"
              onClick={() => {
                setDialogVehicle({ type: 'testRide', vehicleId: selectedModel.id })
                setSelectedModel(null)
              }}
              className="h-10 flex-1 rounded-md bg-brand-500 text-xs font-semibold text-white hover:bg-brand-700"
            >
              Agendar Test-Ride
            </button>
          </div>
        </ModalShell>
      )}
      {dialogVehicle?.type === 'simulator' && (
        <SimulatorDialog initialVehicleId={dialogVehicle.vehicleId} onClose={() => setDialogVehicle(null)} />
      )}
      {dialogVehicle?.type === 'testRide' && (
        <TestRideDialog
          initialVehicleId={dialogVehicle.vehicleId}
          onClose={() => setDialogVehicle(null)}
          onSuccess={() => setDialogVehicle(null)}
        />
      )}
    </div>
  )
}
