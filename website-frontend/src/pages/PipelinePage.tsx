import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LayoutGrid, List, Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QuickActionButtons } from '../components/features/QuickActionButtons'
import { useQuickActions } from '../components/features/useQuickActions'
import { ApiError } from '../services/api'
import { crmQueryKeys, crmService, type ClienteDTO, type EtapaFunil } from '../services/crmService'

const stages: { id: EtapaFunil; title: string; color: string }[] = [
  { id: 'NOVO_LEAD', title: 'Novo lead', color: 'border-t-[#66A5FF]' },
  { id: 'QUALIFICACAO', title: 'Qualificação', color: 'border-t-warning' },
  { id: 'TEST_RIDE', title: 'Test ride', color: 'border-t-[#B38BFF]' },
  { id: 'PROPOSTA', title: 'Proposta', color: 'border-t-[#35C7E8]' },
  { id: 'FECHAMENTO', title: 'Pedido fechado', color: 'border-t-success' },
  { id: 'POS_VENDA', title: 'Pós-venda', color: 'border-t-success' },
]

const stageTitles = Object.fromEntries(stages.map(({ id, title }) => [id, title])) as Record<EtapaFunil, string>
export function PipelinePage() {
  const { openLead } = useQuickActions()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [view, setView] = useState<'kanban' | 'list'>('kanban')
  const clientsQuery = useQuery({ queryKey: crmQueryKeys.clientes, queryFn: crmService.listarClientes })
  const clients = clientsQuery.data ?? []

  const stageMutation = useMutation({
    mutationFn: ({ id, etapa }: { id: string; etapa: EtapaFunil }) => crmService.moverEtapaFunil(id, etapa),
    onMutate: async ({ id, etapa }) => {
      await queryClient.cancelQueries({ queryKey: crmQueryKeys.clientes })
      const previous = queryClient.getQueryData<ClienteDTO[]>(crmQueryKeys.clientes)
      queryClient.setQueryData<ClienteDTO[]>(crmQueryKeys.clientes, (current) =>
        current?.map((client) => client.id === id ? { ...client, etapaFunil: etapa } : client),
      )
      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(crmQueryKeys.clientes, context.previous)
    },
    onSettled: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: crmQueryKeys.clientes }),
      queryClient.invalidateQueries({ queryKey: crmQueryKeys.dashboard }),
    ]),
  })

  const loadingMessage = clientsQuery.isLoading
    ? 'Carregando oportunidades...'
    : clientsQuery.isError
      ? clientsQuery.error instanceof ApiError ? clientsQuery.error.message : 'Não foi possível carregar as oportunidades.'
      : null

  return (
    <div className="mx-auto max-w-[1152px]">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Pipeline de vendas</h1>
          <p className="mt-1 text-sm text-slate-400">Cada conversa, um novo caminho para a mobilidade.</p>
        </div>
        <QuickActionButtons />
      </div>

      <div className="mb-3 mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <span className="text-xs font-semibold">{clients.length} oportunidades</span>
        <div className="ml-auto flex items-center gap-2">
          <div className="ml-1 flex rounded-lg bg-elevated p-1" role="group" aria-label="Visualização do pipeline">
            <button type="button" aria-label="Exibir como kanban" aria-pressed={view === 'kanban'} onClick={() => setView('kanban')} className={`flex h-7 w-8 items-center justify-center rounded-md ${view === 'kanban' ? 'border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-400 hover:text-slate-700'}`}>
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button type="button" aria-label="Exibir como lista" aria-pressed={view === 'list'} onClick={() => setView('list')} className={`flex h-7 w-8 items-center justify-center rounded-md ${view === 'list' ? 'border border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : 'text-slate-400 hover:text-slate-700'}`}>
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {loadingMessage ? (
        <p role={clientsQuery.isError ? 'alert' : 'status'} className="rounded-lg bg-elevated p-6 text-sm text-slate-300">{loadingMessage}</p>
      ) : clients.length === 0 ? (
        <div className="rounded-lg bg-elevated p-8 text-center">
          <p className="text-sm text-slate-300">Ainda não há clientes no pipeline.</p>
          <button type="button" onClick={() => openLead('NOVO_LEAD')} className="mt-4 rounded-md bg-brand-500 px-4 py-2 text-xs font-semibold hover:bg-brand-700">Cadastrar lead</button>
        </div>
      ) : view === 'kanban' ? (
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[1120px] grid-cols-6 gap-3">
            {stages.map((stage) => {
              const stageClients = clients.filter((client) => client.etapaFunil === stage.id)
              return (
                <section key={stage.id} className={`flex min-h-[440px] flex-col rounded-b-lg border-t-[3px] ${stage.color} bg-elevated p-2`}>
                  <header className="flex h-11 items-center justify-between gap-1 px-1">
                    <h2 className="truncate text-[11px] font-semibold">{stage.title}</h2>
                    <span className="text-[10px] text-slate-400">{stageClients.length}</span>
                  </header>
                  <div className="space-y-3">
                    {stageClients.map((client) => (
                      <ClientCard
                        key={client.id}
                        client={client}
                        mutationPending={stageMutation.isPending}
                        onOpen={() => navigate(`/clientes?busca=${encodeURIComponent(client.nome)}`)}
                        onStageChange={(etapa) => stageMutation.mutate({ id: client.id, etapa })}
                      />
                    ))}
                  </div>
                  <button type="button" onClick={() => openLead(stage.id)} className="mt-auto flex items-center gap-1 px-1 py-3 text-[10px] text-slate-400 hover:text-brand-500">
                    <Plus className="h-3 w-3" />Adicionar lead
                  </button>
                </section>
              )
            })}
          </div>
        </div>
      ) : (
        <section className="overflow-hidden rounded-xl bg-elevated" aria-label="Lista de oportunidades">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="border-b border-border text-[9px] uppercase tracking-wide text-slate-400">
                <tr>
                  {['Cliente', 'Cidade', 'Telefone', 'Origem', 'Etapa'].map((column) => <th key={column} className="px-5 py-3 font-semibold">{column}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {clients.map((client) => (
                  <tr key={client.id} className="text-[11px] transition-colors hover:bg-raised">
                    <td className="px-5 py-4">
                      <button type="button" onClick={() => navigate(`/clientes?busca=${encodeURIComponent(client.nome)}`)} className="font-semibold text-slate-100 hover:text-brand-500">
                        {client.nome}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-slate-300">{client.cidade || '—'}</td>
                    <td className="px-5 py-4 text-slate-300">{client.telefone}</td>
                    <td className="px-5 py-4 text-slate-400">{client.origemLead}</td>
                    <td className="px-5 py-4">
                      <StageSelect value={client.etapaFunil} disabled={stageMutation.isPending} onChange={(etapa) => stageMutation.mutate({ id: client.id, etapa })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {stageMutation.isError && <p role="alert" className="mt-3 text-xs text-rose-300">{stageMutation.error instanceof ApiError ? stageMutation.error.message : 'Não foi possível atualizar a etapa.'}</p>}
      <p className="mt-4 text-[10px] leading-relaxed text-slate-400">Atualize a etapa pelo seletor; a alteração é salva no servidor e revertida automaticamente se falhar.</p>
    </div>
  )
}

function ClientCard({ client, mutationPending, onOpen, onStageChange }: { client: ClienteDTO; mutationPending: boolean; onOpen(): void; onStageChange(etapa: EtapaFunil): void }) {
  return (
    <article className="rounded-lg border border-[#344258] bg-raised p-3">
      <button type="button" onClick={onOpen} className="text-left text-[11px] font-medium hover:text-brand-500">{client.nome}</button>
      <p className="mt-2 text-[10px] text-slate-400">{client.cidade || client.telefone}</p>
      <p className="mt-3 truncate text-[9px] text-slate-400">{client.origemLead}</p>
      <StageSelect value={client.etapaFunil} disabled={mutationPending} onChange={onStageChange} />
    </article>
  )
}

function StageSelect({ value, disabled, onChange }: { value: EtapaFunil; disabled: boolean; onChange(etapa: EtapaFunil): void }) {
  const currentIndex = stages.findIndex((stage) => stage.id === value)
  const availableStages = stages.filter((_stage, index) => {
    if (value === 'FECHAMENTO' || value === 'POS_VENDA') return index === currentIndex
    return index >= currentIndex - 1 && index <= currentIndex + 1
  })

  return (
    <select aria-label="Etapa do funil" value={value} disabled={disabled} onChange={(event) => onChange(event.target.value as EtapaFunil)} className="mt-2 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-[9px] text-slate-700 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      {availableStages.map((stage) => <option key={stage.id} value={stage.id}>{stageTitles[stage.id]}</option>)}
    </select>
  )
}
