import { useState } from 'react'
import { Search } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { QuickActionButtons } from '../components/features/QuickActionButtons'
import { crmQueryKeys, crmService, type EtapaFunil } from '../services/crmService'
import { ApiError } from '../services/api'

const stages: Record<EtapaFunil, string> = {
  NOVO_LEAD: 'Novo lead',
  QUALIFICACAO: 'Qualificação',
  TEST_RIDE: 'Test ride',
  PROPOSTA: 'Proposta',
  FECHAMENTO: 'Fechamento',
  POS_VENDA: 'Pós-venda',
}

export function ClientsPage() {
  const [search, setSearch] = useState('')
  const clientsQuery = useQuery({ queryKey: crmQueryKeys.clientes, queryFn: crmService.listarClientes })
  const clients = clientsQuery.data ?? []
  const visibleClients = clients.filter((client) => (
    `${client.nome} ${client.email ?? ''} ${client.telefone} ${client.cidade ?? ''}`.toLowerCase().includes(search.toLowerCase())
  ))

  return (
    <div className="mx-auto max-w-[1152px]">
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Clientes</h1>
          <p className="mt-1 text-sm text-slate-400">Clientes e leads cadastrados na API All Motors.</p>
        </div>
        <QuickActionButtons />
      </header>

      <section className="mt-7 overflow-hidden rounded-xl bg-elevated">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <label className="flex h-10 max-w-md flex-1 items-center gap-2 rounded-lg border border-border bg-raised px-3 text-slate-300">
            <Search className="h-4 w-4 text-slate-400" />
            <span className="sr-only">Buscar clientes</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nome, e-mail, telefone ou cidade" className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-400" />
          </label>
          <p className="text-xs text-slate-400">{visibleClients.length} clientes</p>
        </div>
        {clientsQuery.isLoading ? (
          <p role="status" className="p-8 text-center text-sm text-slate-300">Carregando clientes...</p>
        ) : clientsQuery.isError ? (
          <p role="alert" className="p-8 text-center text-sm text-rose-300">
            {clientsQuery.error instanceof ApiError ? clientsQuery.error.message : 'Não foi possível carregar os clientes.'}
          </p>
        ) : visibleClients.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-400">{search ? 'Nenhum cliente corresponde à busca.' : 'Nenhum cliente cadastrado.'}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="border-b border-border bg-raised text-[9px] uppercase tracking-wide text-slate-400">
                <tr>
                  {['Nome', 'Telefone', 'E-mail', 'Cidade', 'Origem', 'Etapa'].map((column) => <th key={column} className="px-4 py-3 font-semibold">{column}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleClients.map((client) => (
                  <tr key={client.id} className="text-xs text-slate-200 hover:bg-raised">
                    <td className="px-4 py-4 font-semibold">{client.nome}</td>
                    <td className="px-4 py-4">{client.telefone}</td>
                    <td className="px-4 py-4 text-slate-300">{client.email || '—'}</td>
                    <td className="px-4 py-4 text-slate-300">{client.cidade || '—'}</td>
                    <td className="px-4 py-4 text-slate-400">{client.origemLead}</td>
                    <td className="px-4 py-4"><span className="rounded-md bg-[#172B49] px-2 py-1 text-[10px] text-[#CFE1FF]">{stages[client.etapaFunil]}</span></td>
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
