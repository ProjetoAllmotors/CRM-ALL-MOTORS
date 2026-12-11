import { useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../../services/api'
import { crmQueryKeys, crmService } from '../../services/crmService'
import { ModalShell } from './ModalShell'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

interface SimulatorDialogProps {
  onClose(): void
  initialVehicleId?: string
}

export function SimulatorDialog({ onClose, initialVehicleId }: SimulatorDialogProps) {
  const queryClient = useQueryClient()
  const clientsQuery = useQuery({ queryKey: crmQueryKeys.clientes, queryFn: crmService.listarClientes })
  const catalogQuery = useQuery({ queryKey: crmQueryKeys.catalogo, queryFn: crmService.listarCatalogo })
  const clients = clientsQuery.data ?? []
  const products = (catalogQuery.data ?? []).filter((vehicle) => vehicle.ativo && vehicle.estoqueDisponivel > 0)
  const [selectedClientId, setSelectedClientId] = useState('')
  const [selectedVehicleId, setSelectedVehicleId] = useState(initialVehicleId ?? '')
  const [downPaymentText, setDownPaymentText] = useState('')
  const [installments, setInstallments] = useState(12)
  const [distance, setDistance] = useState(1000)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const product = products.find((item) => item.id === selectedVehicleId) ?? products[0]

  const downPayment = Math.max(0, Number(downPaymentText.replace(/\D/g, '')) || 0)
  const effectiveDownPayment = Math.min(downPayment, product?.precoSugerido ?? 0)
  const principal = Math.max(0, (product?.precoSugerido ?? 0) - effectiveDownPayment)
  const kmFactor = Math.max(0, distance) / 1000
  const fuel = 174.29 * kmFactor
  const electricity = 33.25 * kmFactor
  const estimate = {
    installment: principal / installments,
    total: effectiveDownPayment + principal,
    fuel,
    electricity,
    savings: fuel - electricity,
  }

  async function saveProposal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    if (!selectedClientId || !product) {
      setErrorMessage('Selecione um cliente e um veículo com estoque disponível.')
      return
    }

    setSaving(true)
    try {
      const proposal = await crmService.gerarProposta({
        clienteId: selectedClientId,
        veiculoId: product.id,
        valorEntrada: effectiveDownPayment,
        parcelas: installments,
        taxaJurosMensal: 0,
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.propostas }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.clientes }),
      ])
      setSuccessMessage(`Proposta ${proposal.id} salva. O lead avançou para Proposta.`)
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : 'Não foi possível salvar a proposta. Tente novamente.')
    } finally {
      setSaving(false)
    }
  }

  const queryError = clientsQuery.isError || catalogQuery.isError

  return (
    <ModalShell title="Parcelas & economia" description="Simule as parcelas e salve uma proposta para um cliente." onClose={onClose} size="large">
      <form onSubmit={saveProposal} className="space-y-3">
        <Field label="Cliente">
          <select required value={selectedClientId} onChange={(event) => setSelectedClientId(event.target.value)} className="field-control" disabled={clientsQuery.isLoading || clients.length === 0}>
            <option value="">Selecione um cliente</option>
            {clients.map((client) => <option key={client.id} value={client.id}>{client.nome}</option>)}
          </select>
        </Field>
        <Field label="Modelo">
          <select required value={product?.id ?? ''} onChange={(event) => {
            setSelectedVehicleId(event.target.value)
            const nextProduct = products.find((item) => item.id === event.target.value)
            if (nextProduct && downPaymentText) {
              const current = Number(downPaymentText.replace(/\D/g, '')) || 0
              setDownPaymentText(String(Math.min(current, nextProduct.precoSugerido)))
            }
          }} className="field-control" disabled={catalogQuery.isLoading || products.length === 0}>
            <option value="">Selecione um veículo</option>
            {products.map((item) => <option key={item.id} value={item.id}>{item.modelo} · {currency.format(item.precoSugerido)}</option>)}
          </select>
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Entrada">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400">R$</span>
              <input
                type="text"
                inputMode="decimal"
                value={downPaymentText}
                placeholder="0"
                onChange={(event) => {
                  setDownPaymentText(event.target.value.replace(/\D/g, ''))
                }}
                onBlur={() => {
                  if (!downPaymentText) return
                  setDownPaymentText(String(Math.min(downPayment, product?.precoSugerido ?? 0)))
                }}
                className="field-control pl-9"
              />
            </div>
          </Field>
          <Field label="Condição estimativa">
            <div className="flex h-10 items-center rounded-md border border-slate-300 bg-slate-50 px-3 text-[10px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">Sem juros · estimativa</div>
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Número de parcelas">
            <select value={installments} onChange={(event) => setInstallments(Number(event.target.value))} className="field-control">
              {[1, 6, 10, 12, 18, 24].map((value) => <option key={value} value={value}>{value} {value === 1 ? 'parcela' : 'parcelas'}</option>)}
            </select>
          </Field>
          <Field label="Distância mensal">
            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                value={distance === 0 ? '' : String(distance)}
                placeholder="0"
                onChange={(event) => setDistance(Math.max(0, Number(event.target.value.replace(/\D/g, '')) || 0))}
                className="field-control pr-12"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] text-slate-400">km/mês</span>
            </div>
          </Field>
        </div>

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-[#24395A] dark:bg-[#11284A]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[8px] uppercase tracking-wide text-blue-700 dark:text-[#8AB9FF]">Parcela estimada</p>
              <p className="mt-1 font-heading text-2xl font-semibold">{currency.format(estimate.installment)}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-slate-400">{installments} parcelas</p>
              <p className="mt-1 text-[9px] text-slate-300">Saldo {currency.format((product?.precoSugerido ?? 0) - effectiveDownPayment)}</p>
            </div>
          </div>
          <p className="mt-2 text-[8px] text-slate-400">Total estimado: {currency.format(estimate.total)} · sujeito à análise da instituição financeira.</p>
        </div>

        <div>
          <h3 className="text-[10px] font-semibold">Elétrica vs. gasolina · {distance.toLocaleString('pt-BR')} km/mês</h3>
          <div className="mt-2 flex justify-between text-[9px]">
            <span className="text-slate-400">Gasolina estimada</span><span className="text-warning">{currency.format(estimate.fuel)} / mês</span>
          </div>
          <div className="mt-1 flex justify-between text-[9px]">
            <span className="text-slate-400">Energia estimada</span><span className="text-slate-300">{currency.format(estimate.electricity)} / mês</span>
          </div>
        </div>
        <div className="flex items-center justify-between rounded-md bg-emerald-50 px-3 py-3 dark:bg-[#0D322C]">
          <span className="text-[9px] text-emerald-800 dark:text-emerald-100">Economia estimada</span>
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{currency.format(estimate.savings)} / mês</span>
        </div>
        {queryError && <p role="alert" className="text-[10px] text-rose-300">Não foi possível carregar clientes ou veículos.</p>}
        {clientsQuery.isSuccess && clients.length === 0 && <p className="text-[10px] text-amber-300">Cadastre um cliente antes de gerar uma proposta.</p>}
        {catalogQuery.isSuccess && products.length === 0 && <p className="text-[10px] text-amber-300">Não há veículos ativos com estoque disponível.</p>}
        {errorMessage && <p role="alert" className="text-[10px] text-rose-300">{errorMessage}</p>}
        {successMessage && <p role="status" className="text-[10px] text-emerald-300">{successMessage}</p>}
        <p className="text-[8px] leading-relaxed text-slate-500">Estimativa demonstrativa de consumo; o resultado real varia conforme percurso, tarifa, combustível e condições de uso.</p>
        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="h-10 flex-1 rounded-md border border-slate-300 bg-white text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">Fechar</button>
          <button type="submit" disabled={saving || clients.length === 0 || products.length === 0} className="h-10 flex-1 rounded-md bg-brand-500 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {saving ? 'Salvando...' : successMessage ? 'Salvar outra proposta' : 'Salvar proposta'}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-[10px] font-medium text-slate-700 dark:text-slate-200">{label}</span>{children}</label>
}
