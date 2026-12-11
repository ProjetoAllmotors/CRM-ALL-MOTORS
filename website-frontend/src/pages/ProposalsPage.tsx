import { useState } from 'react'
import { FileText, Plus, Search } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useQuickActions } from '../components/features/useQuickActions'
import { ApiError } from '../services/api'
import { crmQueryKeys, crmService } from '../services/crmService'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const statuses = {
  EM_ANALISE: 'Em análise',
  APROVADA: 'Aprovada',
  RECUSADA: 'Recusada',
  CONVERTIDA: 'Convertida',
}

export function ProposalsPage() {
  const { openSimulator } = useQuickActions()
  const [search, setSearch] = useState('')
  const proposalsQuery = useQuery({ queryKey: crmQueryKeys.propostas, queryFn: crmService.listarPropostas })
  const proposals = proposalsQuery.data ?? []
  const visibleProposals = proposals.filter((proposal) => (
    `${proposal.id} ${proposal.clienteNome} ${proposal.veiculoModelo} ${proposal.status}`.toLowerCase().includes(search.toLowerCase())
  ))

  return (
    <div className="mx-auto max-w-[1500px]">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">CRM All Motors</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-slate-50">Propostas comerciais</h1>
        </div>
        <button type="button" onClick={openSimulator} className="flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-brand-500 px-4 text-sm font-bold text-white hover:bg-brand-700">
          <Plus className="h-4 w-4" />Nova proposta
        </button>
      </header>

      <section className="overflow-hidden rounded-xl border border-border bg-elevated">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <label className="flex h-10 max-w-md flex-1 items-center gap-2 rounded-lg border border-border bg-raised px-3 text-slate-300">
            <Search className="h-4 w-4 text-slate-400" />
            <span className="sr-only">Buscar propostas comerciais</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por cliente, veículo ou status" className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-400" />
          </label>
          <p className="text-xs text-slate-400">{visibleProposals.length} propostas</p>
        </div>
        {proposalsQuery.isLoading ? (
          <p role="status" className="p-8 text-center text-sm text-slate-300">Carregando propostas...</p>
        ) : proposalsQuery.isError ? (
          <p role="alert" className="p-8 text-center text-sm text-rose-300">
            {proposalsQuery.error instanceof ApiError ? proposalsQuery.error.message : 'Não foi possível carregar as propostas.'}
          </p>
        ) : visibleProposals.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center p-8 text-center">
            <FileText className="h-8 w-8 text-slate-500" />
            <h2 className="mt-3 font-heading text-base font-semibold text-slate-100">Nenhuma proposta encontrada</h2>
            <p className="mt-1 text-sm text-slate-400">{search ? 'Altere os termos da busca.' : 'Crie uma proposta para ela aparecer nesta lista.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-raised text-[10px] uppercase tracking-wide text-slate-400">
                <tr>
                  {['Proposta', 'Cliente', 'Modelo', 'Entrada', 'Parcelas', 'Valor total', 'Status'].map((column) => <th key={column} className="px-5 py-3 font-semibold">{column}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleProposals.map((proposal) => (
                  <tr key={proposal.id} className="text-xs text-slate-200 transition-colors hover:bg-raised">
                    <td className="px-5 py-4 font-semibold text-[#8AB9FF]">{proposal.id.slice(0, 8)}</td>
                    <td className="px-5 py-4">{proposal.clienteNome}</td>
                    <td className="px-5 py-4 text-slate-300">{proposal.veiculoModelo}</td>
                    <td className="px-5 py-4">{currency.format(proposal.valorEntrada)}</td>
                    <td className="px-5 py-4">{proposal.parcelas} × {currency.format(proposal.valorParcela)}</td>
                    <td className="px-5 py-4">{currency.format(proposal.valorTotal)}</td>
                    <td className="px-5 py-4"><span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[10px] text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">{statuses[proposal.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
