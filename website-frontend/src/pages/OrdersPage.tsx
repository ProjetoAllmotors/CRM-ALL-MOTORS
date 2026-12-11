import { useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../services/api'
import { crmQueryKeys, crmService, type PedidoDTO } from '../services/crmService'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function formatCpf(value: string | null | undefined) {
  const digits = (value ?? '').replace(/\D/g, '').slice(0, 11)
  if (digits.length !== 11) return value || 'Não informado'
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`
}

export function OrdersPage() {
  const [creating, setCreating] = useState(false)
  const [propostaId, setPropostaId] = useState('')
  const [formaPagamento, setFormaPagamento] = useState('PIX')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const queryClient = useQueryClient()
  const pedidosQuery = useQuery({ queryKey: ['crm', 'pedidos'] as const, queryFn: crmService.listarPedidos })
  const propostasQuery = useQuery({ queryKey: crmQueryKeys.propostas, queryFn: crmService.listarPropostas })
  const pedidos = pedidosQuery.data ?? []
  const propostasDisponiveis = (propostasQuery.data ?? []).filter((proposta) => proposta.status !== 'CONVERTIDA')
  const propostaSelecionada = propostasDisponiveis.find((proposta) => proposta.id === propostaId)

  async function registrarVenda(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!propostaId) {
      setNotice('Selecione uma proposta aprovada.')
      return
    }
    setSaving(true)
    setNotice('')
    try {
      await crmService.fecharPedido(propostaId, formaPagamento)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['crm', 'pedidos'] }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.propostas }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.clientes }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.catalogo }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.dashboard }),
      ])
      setCreating(false)
      setPropostaId('')
      setNotice('Venda registrada e vinculada ao cliente e ao veículo.')
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : 'Não foi possível registrar a venda.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1152px]">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Pedidos e registro de venda</h1>
          <p className="mt-1 text-sm text-slate-400">Pedidos sincronizados com propostas, clientes e catálogo.</p>
        </div>
        <button type="button" onClick={() => setCreating(true)} className="flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-700">
          <Plus className="h-4 w-4" />Registrar venda
        </button>
      </header>

      <section className="mt-7 overflow-hidden rounded-xl bg-elevated">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Pedidos</h2>
        </div>
        {pedidosQuery.isLoading ? (
          <p role="status" className="p-8 text-center text-sm text-slate-300">Carregando pedidos...</p>
        ) : pedidosQuery.isError ? (
          <p role="alert" className="p-8 text-center text-sm text-rose-300">
            {pedidosQuery.error instanceof ApiError ? pedidosQuery.error.message : 'Não foi possível carregar os pedidos.'}
          </p>
        ) : pedidos.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-400">Nenhum pedido registrado.</p>
        ) : (
          <div className="divide-y divide-border">
            {pedidos.map((pedido: PedidoDTO) => (
              <article key={pedido.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[90px_minmax(160px,1fr)_minmax(160px,1fr)_120px_minmax(160px,1fr)] sm:items-center">
                <span className="text-[10px] font-semibold text-[#66A5FF]">#{pedido.numeroPedido ?? pedido.id.slice(0, 8)}</span>
                <span className="text-xs font-medium">{pedido.clienteNome}</span>
                <span className="text-[10px] text-slate-300">{pedido.veiculoModelo}</span>
                <span className="text-xs font-semibold">{currency.format(pedido.valorFinal)}</span>
                <span className="justify-self-start rounded-md border border-blue-200 bg-blue-50 px-2 py-1.5 text-[9px] text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">{pedido.statusEntrega}</span>
              </article>
            ))}
          </div>
        )}
      </section>

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={registrarVenda} className="w-full max-w-md rounded-xl border border-border bg-elevated p-5 shadow-2xl">
            <h2 className="font-heading text-lg font-semibold">Registrar venda</h2>
            <label className="mt-5 block text-xs text-slate-300">Proposta
              <select required value={propostaId} onChange={(event) => setPropostaId(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs">
                <option value="">Selecione uma proposta</option>
                {propostasDisponiveis.map((proposta) => (
                  <option key={proposta.id} value={proposta.id}>
                    {proposta.clienteNome} · {proposta.veiculoModelo} · {currency.format(proposta.valorTotal)}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-xs text-slate-300">Forma de pagamento
              <select value={formaPagamento} onChange={(event) => setFormaPagamento(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs">
                {['PIX', 'CARTAO', 'FINANCIAMENTO', 'DINHEIRO'].map((forma) => <option key={forma} value={forma}>{forma}</option>)}
              </select>
            </label>
            {formaPagamento === 'FINANCIAMENTO' && propostaSelecionada && (
              <section className="mt-4 rounded-lg border border-[#26354D] bg-raised p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Dados para consulta financeira</p>
                <dl className="mt-2 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-[9px] text-slate-400">CPF/CNPJ</dt>
                    <dd className="mt-1 font-semibold text-slate-100">{formatCpf(propostaSelecionada.clienteCpfCnpj)}</dd>
                  </div>
                  <div>
                    <dt className="text-[9px] text-slate-400">Banco</dt>
                    <dd className="mt-1 font-semibold text-slate-100">{propostaSelecionada.clienteBancoPreferencia || 'Não informado'}</dd>
                  </div>
                </dl>
              </section>
            )}
            {propostasDisponiveis.length === 0 && <p className="mt-3 text-[10px] text-amber-300">Não há propostas disponíveis para fechamento.</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setCreating(false)} className="h-9 rounded-md px-3 text-xs text-slate-300 hover:bg-raised">Cancelar</button>
              <button type="submit" disabled={saving || propostasDisponiveis.length === 0} className="flex h-9 items-center gap-2 rounded-md bg-brand-500 px-3 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
                <Check className="h-3.5 w-3.5" />{saving ? 'Registrando...' : 'Registrar'}
              </button>
            </div>
          </form>
        </div>
      )}
      {notice && <p role="status" className="mt-4 rounded-lg bg-[#12305B] px-4 py-3 text-xs text-[#CFE1FF]">{notice}</p>}
    </div>
  )
}
