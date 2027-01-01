import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Pencil, Search, Trash2 } from 'lucide-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { QuickActionButtons } from '../components/features/QuickActionButtons'
import { ClientEditDialog } from '../components/features/ClientEditDialog'
import { formatDateOnly, formatTimestampPtBr } from '../utils/clientData'
import { crmQueryKeys, crmService, type ClienteDTO, type EtapaFunil } from '../services/crmService'
import { ApiError } from '../services/api'

const stages: Record<EtapaFunil, string> = {
  NOVO_LEAD: 'Novo lead',
  QUALIFICACAO: 'Qualificação',
  TEST_RIDE: 'Test ride',
  PROPOSTA: 'Proposta',
  FECHAMENTO: 'Pedido fechado',
  POS_VENDA: 'Pós-venda',
}

function formatCpf(value: string | null | undefined) {
  const digits = (value ?? '').replace(/\D/g, '').slice(0, 11)
  if (digits.length !== 11) return value || '—'
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
}

function whatsappStatus(client: ClienteDTO) {
  if (client.optOut) return 'Descadastrado'
  if (!client.whatsappAutorizado) return 'Sem autorização'
  const authorizedAt = formatTimestampPtBr(client.whatsappAutorizadoEm)
  return authorizedAt ? `WhatsApp autorizado em ${authorizedAt}` : 'WhatsApp autorizado'
}

export function ClientsPage() {
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState(() => searchParams.get('busca') ?? '')
  const [pendingDelete, setPendingDelete] = useState<ClienteDTO | null>(null)
  const [pendingEdit, setPendingEdit] = useState<ClienteDTO | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [feedback, setFeedback] = useState('')
  const queryClient = useQueryClient()
  const clientsQuery = useQuery({ queryKey: crmQueryKeys.clientes, queryFn: crmService.listarClientes })
  const clients = clientsQuery.data ?? []
  const visibleClients = clients.filter((client) => (
    `${client.nome} ${client.email ?? ''} ${client.telefone} ${client.cidade ?? ''}`.toLowerCase().includes(search.toLowerCase())
  ))

  async function confirmarExclusao() {
    if (!pendingDelete) return
    setDeleting(true)
    setFeedback('')
    try {
      await crmService.excluirCliente(pendingDelete.id)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.clientes }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.testRides }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.propostas }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.dashboard }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.followups }),
      ])
      setFeedback(`Cliente ${pendingDelete.nome} excluído.`)
      setPendingDelete(null)
    } catch (error) {
      setFeedback(error instanceof ApiError ? error.message : 'Não foi possível excluir o cliente.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1152px]">
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Leads e clientes</h1>
          <p className="mt-1 text-sm text-slate-400">Leads e clientes cadastrados na API All Motors.</p>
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
            <table className="w-full min-w-[1080px] text-left">
              <thead className="border-b border-border bg-raised text-[9px] uppercase tracking-wide text-slate-400">
                <tr>
                  {['Nome', 'Telefone', 'E-mail', 'CPF/CNPJ', 'Nascimento', 'WhatsApp', 'Banco', 'Cidade', 'Origem', 'Etapa', 'Ações'].map((column) => <th key={column} className="px-4 py-3 font-semibold">{column}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleClients.map((client) => (
                  <tr key={client.id} className="text-xs text-slate-200 hover:bg-raised">
                    <td className="px-4 py-4 font-semibold">{client.nome}</td>
                    <td className="px-4 py-4">{client.telefone}</td>
                    <td className="px-4 py-4 text-slate-300">{client.email || '—'}</td>
                    <td className="px-4 py-4 text-slate-300">{formatCpf(client.cpfCnpj)}</td>
                    <td className="px-4 py-4 text-slate-300">{formatDateOnly(client.dataNascimento)}</td>
                    <td className="px-4 py-4">
                      <span className={`whitespace-nowrap rounded-md border px-2 py-1 text-[10px] ${
                        client.optOut
                          ? 'border-amber-700 bg-amber-950 text-amber-200'
                          : client.whatsappAutorizado
                            ? 'border-emerald-700 bg-emerald-950 text-emerald-200'
                            : 'border-slate-700 bg-slate-800 text-slate-300'
                      }`}>
                        {whatsappStatus(client)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-300">{client.bancoPreferencia || '—'}</td>
                    <td className="px-4 py-4 text-slate-300">{client.cidade || '—'}</td>
                    <td className="px-4 py-4 text-slate-400">{client.origemLead}</td>
                    <td className="px-4 py-4"><span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-1 text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">{stages[client.etapaFunil]}</span></td>
                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        aria-label={`Editar ${client.nome}`}
                        onClick={() => setPendingEdit(client)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Excluir ${client.nome}`}
                        onClick={() => setPendingDelete(client)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-rose-950 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {feedback && <p role="status" className="mt-4 rounded-lg bg-elevated px-4 py-3 text-xs text-slate-300">{feedback}</p>}
      {pendingEdit && (
        <ClientEditDialog
          client={pendingEdit}
          onClose={() => setPendingEdit(null)}
          onSaved={() => setFeedback(`Dados de ${pendingEdit.nome} atualizados.`)}
        />
      )}
      {pendingDelete && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <section role="dialog" aria-modal="true" aria-labelledby="delete-client-title" className="w-full max-w-md rounded-xl border border-border bg-elevated p-5 shadow-2xl">
            <h2 id="delete-client-title" className="text-base font-semibold">Excluir cliente</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Excluir <strong className="text-slate-200">{pendingDelete.nome}</strong>? Test-rides, propostas, pedidos e follow-ups relacionados também serão removidos.
            </p>
            <div className="mt-5 flex gap-3">
              <button type="button" disabled={deleting} onClick={() => setPendingDelete(null)} className="h-9 flex-1 rounded-md bg-raised text-xs hover:bg-slate-700">Cancelar</button>
              <button type="button" disabled={deleting} onClick={confirmarExclusao} className="h-9 flex-1 rounded-md bg-rose-700 text-xs font-semibold text-white hover:bg-rose-600 disabled:opacity-60">
                {deleting ? 'Excluindo...' : 'Excluir cliente'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
