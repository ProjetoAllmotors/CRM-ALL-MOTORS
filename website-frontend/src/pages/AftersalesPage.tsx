import { useState, type FormEvent } from 'react'
import { CalendarDays, Check, Plus, X } from 'lucide-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../services/api'
import { crmQueryKeys, crmService } from '../services/crmService'

export function AftersalesPage() {
  const [notice, setNotice] = useState('')
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)
  const [clienteId, setClienteId] = useState('')
  const [titulo, setTitulo] = useState('')
  const [agendadoPara, setAgendadoPara] = useState('')
  const [saving, setSaving] = useState(false)
  const queryClient = useQueryClient()
  const pedidosQuery = useQuery({ queryKey: ['crm', 'pedidos'] as const, queryFn: crmService.listarPedidos })
  const clientesQuery = useQuery({ queryKey: crmQueryKeys.clientes, queryFn: crmService.listarClientes })
  const followupsQuery = useQuery({ queryKey: crmQueryKeys.followups, queryFn: crmService.listarFollowups })

  const pedidosEntregues = (pedidosQuery.data ?? []).filter((pedido) => pedido.statusEntrega === 'ENTREGUE')
  const clientesPosVenda = (clientesQuery.data ?? []).filter((cliente) => cliente.etapaFunil === 'POS_VENDA')
  const followupsPosVenda = (followupsQuery.data ?? []).filter((followup) =>
    pedidosEntregues.some((pedido) => pedido.clienteId === followup.clienteId),
  )

  async function submitRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!clienteId || !titulo.trim() || !agendadoPara) {
      setNotice('Selecione o cliente, informe o título e a data.')
      return
    }
    setSaving(true)
    setNotice('')
    try {
      await crmService.criarFollowup({
        clienteId,
        titulo: titulo.trim(),
        canal: 'WhatsApp',
        agendadoPara,
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.followups }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.clientes }),
      ])
      setIsRegisterOpen(false)
      setClienteId('')
      setTitulo('')
      setAgendadoPara('')
      setNotice('Acompanhamento pós-venda registrado.')
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : 'Não foi possível registrar o atendimento.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1152px]">
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Pós-venda</h1>
          <p className="mt-1 text-sm text-slate-400">Cuidados ligados às entregas e aos clientes após a venda.</p>
        </div>
        <button type="button" onClick={() => setIsRegisterOpen(true)} className="flex h-[38px] items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-xs font-medium text-white hover:bg-brand-700">
          <Plus className="h-4 w-4" />Novo atendimento
        </button>
      </header>

      <section className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,.7fr)]">
        <article className="overflow-hidden rounded-xl bg-elevated">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold">Atendimentos em andamento</h2>
            <p className="mt-1 text-[10px] text-slate-400">Acompanhamentos vinculados a clientes entregues</p>
          </div>
          {followupsQuery.isLoading ? (
            <p role="status" className="p-8 text-center text-sm text-slate-300">Carregando atendimentos...</p>
          ) : followupsQuery.isError ? (
            <p role="alert" className="p-8 text-center text-sm text-rose-300">
              {followupsQuery.error instanceof ApiError ? followupsQuery.error.message : 'Não foi possível carregar os atendimentos.'}
            </p>
          ) : followupsPosVenda.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">Nenhum acompanhamento pós-venda registrado.</p>
          ) : (
            <div className="divide-y divide-border">
              {followupsPosVenda.map((followup) => (
                <article key={followup.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(160px,1fr)_minmax(150px,1fr)_110px] sm:items-center">
                  <div>
                    <h3 className="text-xs font-semibold">{followup.clienteNome}</h3>
                    <p className="mt-1 text-[10px] text-slate-400">{followup.titulo}</p>
                  </div>
                  <p className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <CalendarDays className="h-3 w-3 text-slate-400" />
                    {new Date(followup.agendadoPara).toLocaleString('pt-BR')}
                  </p>
                  <span className={`justify-self-start rounded-md border px-2 py-1.5 text-[9px] sm:justify-self-end ${followup.concluido ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'}`}>
                    {followup.concluido ? 'Concluído' : 'Agendado'}
                  </span>
                </article>
              ))}
            </div>
          )}
        </article>

        <article className="rounded-xl bg-elevated p-5">
          <h2 className="text-base font-semibold">Clientes entregues</h2>
          <div className="mt-5 space-y-3">
            {clientesPosVenda.length === 0 ? (
              <p className="text-[10px] text-slate-400">Nenhum cliente em pós-venda.</p>
            ) : clientesPosVenda.map((cliente) => (
              <div key={cliente.id} className="flex items-center gap-3 rounded-lg bg-raised p-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#12305B]"><Check className="h-4 w-4 text-[#8AB9FF]" /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold">{cliente.nome}</p>
                  <p className="mt-1 truncate text-[9px] text-slate-400">{cliente.cidade || cliente.telefone}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      {notice && (
        <div role="status" className="mt-4 flex items-center justify-between rounded-lg bg-[#12305B] px-4 py-3 text-xs text-[#CFE1FF]">
          {notice}
          <button type="button" onClick={() => setNotice('')} aria-label="Fechar aviso">×</button>
        </div>
      )}

      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={submitRegister} role="dialog" aria-modal="true" className="w-full max-w-[560px] rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-[#0b162c] dark:text-slate-100">
            <header className="flex items-start justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Registrar acompanhamento</h2>
                <p className="mt-1 text-[10px] text-slate-600 dark:text-slate-400">O atendimento será vinculado ao cliente entregue.</p>
              </div>
              <button type="button" onClick={() => setIsRegisterOpen(false)} aria-label="Fechar" className="rounded-md p-1 text-slate-400 hover:bg-raised hover:text-white"><X className="h-4 w-4" /></button>
            </header>
            <label className="mt-5 block text-[10px] text-slate-600 dark:text-slate-400">Cliente
              <select required value={clienteId} onChange={(event) => setClienteId(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <option value="">Selecione um cliente entregue</option>
                {pedidosEntregues.map((pedido) => <option key={pedido.clienteId} value={pedido.clienteId}>{pedido.clienteNome}</option>)}
              </select>
            </label>
            <label className="mt-4 block text-[10px] text-slate-600 dark:text-slate-400">Acompanhamento
              <input required value={titulo} onChange={(event) => setTitulo(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" placeholder="Ex.: Revisão de 1.000 km" />
            </label>
            <label className="mt-4 block text-[10px] text-slate-600 dark:text-slate-400">Data e horário
              <input required type="datetime-local" value={agendadoPara} onChange={(event) => setAgendadoPara(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" />
            </label>
            {pedidosEntregues.length === 0 && <p className="mt-3 text-[10px] text-amber-600 dark:text-amber-400">Ainda não há pedidos entregues disponíveis.</p>}
            <footer className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setIsRegisterOpen(false)} className="h-9 rounded-md border border-slate-300 bg-white px-4 text-[10px] text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">Cancelar</button>
              <button type="submit" disabled={saving || pedidosEntregues.length === 0} className="h-9 rounded-md bg-brand-500 px-4 text-[10px] font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
                {saving ? 'Salvando...' : 'Salvar acompanhamento'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </div>
  )
}
