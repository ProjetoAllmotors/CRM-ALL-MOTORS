import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { QuickActionButtons } from '../components/features/QuickActionButtons'
import { useQuickActions } from '../components/features/useQuickActions'
import { ApiError } from '../services/api'
import { crmQueryKeys, crmService } from '../services/crmService'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function CatalogPage() {
  const { openSimulator } = useQuickActions()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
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
              <img src="/images/aima-k1-may.png" alt="" className="h-40 w-full rounded-md object-cover sm:h-[148px]" />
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
              <label className="flex h-8 items-center gap-2 rounded-md bg-[#172B49] px-3">
                <span className="sr-only">Filtrar modelo</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar modelo" className="w-28 bg-transparent text-[10px] placeholder:text-slate-400" />
                <select value={category} onChange={(event) => setCategory(event.target.value)} className="max-w-40 bg-transparent text-[10px] text-[#8AB9FF]">
                  <option className="bg-elevated" value="">Todas as categorias</option>
                  {categories.map((item) => <option className="bg-elevated" key={item} value={item}>{item}</option>)}
                </select>
                <ChevronDown className="h-3 w-3 text-[#8AB9FF]" />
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
                    <tr key={model.id} className="text-[10px] even:bg-[#152238] hover:bg-[#1B2C46]">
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
    </div>
  )
}
