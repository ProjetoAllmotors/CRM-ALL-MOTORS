import { useState } from 'react'
import { CalendarDays, Check, Clock3, MailPlus, PhoneCall, TriangleAlert } from 'lucide-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../services/api'
import { crmQueryKeys, crmService } from '../services/crmService'

export function FollowupsAgendaPage() {
  const [tab, setTab] = useState<'pending' | 'completed' | 'all'>('pending')
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [clienteId, setClienteId] = useState('')
  const [titulo, setTitulo] = useState('')
  const [canal, setCanal] = useState('WhatsApp')
  const [agendadoPara, setAgendadoPara] = useState('')
  const queryClient = useQueryClient()
  const followupsQuery = useQuery({ queryKey: crmQueryKeys.followups, queryFn: crmService.listarFollowups })
  const clientesQuery = useQuery({ queryKey: crmQueryKeys.clientes, queryFn: crmService.listarClientes })
  const followups = followupsQuery.data ?? []
  const clientes = clientesQuery.data ?? []
  const pending = followups.filter((item) => !item.concluido)
  const completed = followups.filter((item) => item.concluido)
  const visible = followups.filter((item) => tab === 'all' || (tab === 'completed' ? item.concluido : !item.concluido))

  async function criarFollowup(event: React.FormEvent<HTMLFormElement>) {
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
        canal,
        agendadoPara,
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.followups }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.clientes }),
      ])
      setCreating(false)
      setClienteId('')
      setTitulo('')
      setAgendadoPara('')
      setNotice('Acompanhamento criado.')
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : 'Não foi possível criar o acompanhamento.')
    } finally {
      setSaving(false)
    }
  }

  async function concluir(itemId: string) {
    setNotice('')
    try {
      await crmService.concluirFollowup(itemId)
      await queryClient.invalidateQueries({ queryKey: crmQueryKeys.followups })
      setNotice('Acompanhamento concluído.')
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : 'Não foi possível concluir o acompanhamento.')
    }
  }

  return (
    <div className="mx-auto max-w-[1152px]">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Agenda de follow-ups</h1>
          <p className="mt-1 text-sm text-slate-400">Acompanhe contatos vinculados aos clientes cadastrados.</p>
        </div>
        <button type="button" onClick={() => setCreating(true)} className="flex h-10 items-center gap-2 self-start rounded-md bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-700">
          <CalendarDays className="h-4 w-4" />Novo acompanhamento
        </button>
      </header>

      <section className="mt-7 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Pendentes', value: pending.length, icon: Clock3, tone: 'text-[#66A5FF]' },
          { label: 'Concluídos', value: completed.length, icon: Check, tone: 'text-emerald-300' },
          { label: 'Total', value: followups.length, icon: TriangleAlert, tone: 'text-slate-300' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <article key={label} className="rounded-xl bg-elevated p-4">
            <div className="flex items-start justify-between">
              <p className="text-[10px] text-slate-400">{label}</p>
              <Icon className={`h-4 w-4 ${tone}`} />
            </div>
            <p className="mt-3 font-heading text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </section>

      <section className="mt-5 overflow-hidden rounded-xl bg-elevated">
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          {(['pending', 'completed', 'all'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`flex h-8 items-center gap-2 rounded-md px-3 text-[10px] ${tab === item ? 'bg-raised text-slate-100' : 'text-slate-400'}`}
            >
              {item === 'pending' ? 'Pendentes' : item === 'completed' ? 'Concluídos' : 'Todos'}
              <span className="rounded-full bg-[#26354D] px-1.5 py-0.5 text-[8px]">
                {item === 'pending' ? pending.length : item === 'completed' ? completed.length : followups.length}
              </span>
            </button>
          ))}
        </div>

        {followupsQuery.isLoading ? (
          <p role="status" className="p-8 text-center text-sm text-slate-300">Carregando acompanhamentos...</p>
        ) : followupsQuery.isError ? (
          <p role="alert" className="p-8 text-center text-sm text-rose-300">
            {followupsQuery.error instanceof ApiError ? followupsQuery.error.message : 'Não foi possível carregar os acompanhamentos.'}
          </p>
        ) : visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-400">Nenhum acompanhamento encontrado.</p>
        ) : (
          <div className="divide-y divide-border">
            {visible.map((item) => (
              <article key={item.id} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(220px,1fr)_180px_130px] md:items-center">
                <div>
                  <h3 className="text-[11px] font-semibold">{item.clienteNome}</h3>
                  <p className="mt-1 text-[9px] text-slate-400">{item.titulo}</p>
                  <p className="mt-1 text-[9px] text-slate-400">Responsável: <span className="text-slate-300">{item.vendedorNome}</span></p>
                </div>
                <p className="text-[10px] text-slate-300">
                  {new Date(item.agendadoPara).toLocaleString('pt-BR')}
                </p>
                <div className="flex items-center justify-end gap-2">
                  {item.concluido ? (
                    <span className="rounded-full bg-emerald-950 px-2 py-1 text-[8px] text-emerald-300">Concluído</span>
                  ) : (
                    <>
                      <span className="flex items-center gap-1 rounded-md bg-[#12305B] px-2 py-1 text-[9px] text-[#8AB9FF]">
                        {item.canal === 'E-mail' ? <MailPlus className="h-3 w-3" /> : <PhoneCall className="h-3 w-3" />}
                        {item.canal}
                      </span>
                      <button type="button" onClick={() => concluir(item.id)} className="h-8 rounded-md bg-emerald-950 px-2.5 text-[9px] text-emerald-300 hover:bg-emerald-900">
                        Concluir
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={criarFollowup} className="w-full max-w-md rounded-xl border border-border bg-elevated p-5 shadow-2xl">
            <h2 className="font-heading text-lg font-semibold">Novo acompanhamento</h2>
            <label className="mt-5 block text-xs text-slate-300">Cliente
              <select required value={clienteId} onChange={(event) => setClienteId(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs">
                <option value="">Selecione um cliente</option>
                {clientes.map((cliente) => <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>)}
              </select>
            </label>
            <label className="mt-4 block text-xs text-slate-300">Título
              <input required value={titulo} onChange={(event) => setTitulo(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs" />
            </label>
            <label className="mt-4 block text-xs text-slate-300">Canal
              <select value={canal} onChange={(event) => setCanal(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs">
                {['WhatsApp', 'Telefone', 'E-mail'].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="mt-4 block text-xs text-slate-300">Data e horário
              <input required type="datetime-local" value={agendadoPara} onChange={(event) => setAgendadoPara(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs" />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setCreating(false)} className="h-9 rounded-md px-3 text-xs text-slate-300 hover:bg-raised">Cancelar</button>
              <button type="submit" disabled={saving} className="h-9 rounded-md bg-brand-500 px-3 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
                {saving ? 'Salvando...' : 'Criar acompanhamento'}
              </button>
            </div>
          </form>
        </div>
      )}
      {notice && <p role="status" className="mt-4 rounded-lg bg-[#12305B] px-4 py-3 text-xs text-[#CFE1FF]">{notice}</p>}
    </div>
  )
}
