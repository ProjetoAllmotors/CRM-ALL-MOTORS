import { useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../services/api'
import { crmQueryKeys, crmService, type NovoEncerramentoPayload } from '../services/crmService'

const motivos = [
  'Preço ou condição comercial',
  'Financiamento recusado',
  'Concorrência',
  'Autonomia',
  'CNH ou ACC',
  'Cliente desistiu',
  'Sem retorno',
  'Outro',
]

export function ClosingPage() {
  const [requesting, setRequesting] = useState(false)
  const [notice, setNotice] = useState('')
  const queryClient = useQueryClient()
  const encerramentosQuery = useQuery({
    queryKey: crmQueryKeys.encerramentos,
    queryFn: crmService.listarEncerramentos,
  })
  const clientesQuery = useQuery({
    queryKey: crmQueryKeys.clientes,
    queryFn: crmService.listarClientes,
  })

  const mutation = useMutation({
    mutationFn: (payload: NovoEncerramentoPayload) => crmService.registrarEncerramento(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: crmQueryKeys.encerramentos })
      setRequesting(false)
      setNotice('Encerramento registrado e preservado no histórico.')
    },
    onError: (error) => {
      setNotice(error instanceof ApiError ? error.message : 'Não foi possível registrar o encerramento.')
    },
  })

  function registrar(formData: FormData) {
    const clienteId = String(formData.get('clienteId') ?? '')
    const clienteNome = String(formData.get('clienteNome') ?? '').trim()
    const motivo = String(formData.get('motivo') ?? '')
    const justificativa = String(formData.get('justificativa') ?? '').trim()
    if ((!clienteId && !clienteNome) || !motivo || justificativa.length < 5) {
      setNotice('Selecione um cliente ou informe o nome, o motivo e uma justificativa.')
      return
    }
    mutation.mutate({
      clienteId: clienteId || undefined,
      clienteNome,
      motivo,
      justificativa,
    })
  }

  const encerramentos = encerramentosQuery.data ?? []
  return (
    <div className="mx-auto max-w-[1152px]">
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Encerramentos</h1>
          <p className="mt-1 text-sm text-slate-400">Registre motivos de perda sem excluir o histórico do cliente.</p>
        </div>
        <button type="button" onClick={() => setRequesting(true)} className="flex h-[38px] items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-xs font-medium text-white hover:bg-brand-700">
          <Plus className="h-4 w-4" />Registrar encerramento
        </button>
      </header>

      <section className="mt-7 overflow-hidden rounded-xl bg-elevated">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Histórico de perdas</h2>
        </div>
        {encerramentosQuery.isLoading ? (
          <p className="p-6 text-xs text-slate-400">Carregando encerramentos...</p>
        ) : encerramentosQuery.isError ? (
          <p className="p-6 text-xs text-rose-300">Não foi possível carregar os encerramentos.</p>
        ) : encerramentos.length === 0 ? (
          <p className="p-6 text-xs text-slate-400">Nenhum encerramento registrado.</p>
        ) : (
          <div className="divide-y divide-border">
            {encerramentos.map((item) => (
              <article key={item.id} className="grid gap-2 px-5 py-4 sm:grid-cols-[1fr_180px] sm:items-start">
                <div>
                  <h3 className="text-xs font-semibold">{item.clienteNome}</h3>
                  <p className="mt-1 text-[10px] text-slate-400">Motivo: {item.motivo}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{item.justificativa}</p>
                </div>
                <p className="text-[10px] text-slate-400">{item.vendedorNome}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {requesting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form action={registrar} className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-border dark:bg-elevated">
            <h2 className="font-heading text-lg font-semibold">Registrar encerramento</h2>
            <p className="mt-1 text-xs text-slate-500">A oportunidade permanecerá registrada no histórico.</p>
            <label className="mt-5 block text-xs text-slate-700 dark:text-slate-300">Cliente
              <select name="clienteId" defaultValue="" className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-[#26354D] dark:bg-raised dark:text-slate-100">
                <option value="">Outro / não cadastrado</option>
                {(clientesQuery.data ?? []).map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-xs text-slate-700 dark:text-slate-300">Nome, se não cadastrado
              <input name="clienteNome" className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 dark:border-[#26354D] dark:bg-raised dark:text-slate-100" placeholder="Nome da oportunidade" />
            </label>
            <label className="mt-4 block text-xs text-slate-700 dark:text-slate-300">Motivo
              <select name="motivo" required defaultValue="" className="mt-2 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 dark:border-[#26354D] dark:bg-raised dark:text-slate-100">
                <option value="" disabled>Selecione um motivo</option>
                {motivos.map((motivo) => <option key={motivo}>{motivo}</option>)}
              </select>
            </label>
            <label className="mt-4 block text-xs text-slate-700 dark:text-slate-300">Justificativa
              <textarea name="justificativa" required minLength={5} rows={3} className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 dark:border-[#26354D] dark:bg-raised dark:text-slate-100" placeholder="Descreva o contexto" />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setRequesting(false)} className="h-9 rounded-md border border-slate-200 px-3 text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-raised">Cancelar</button>
              <button type="submit" disabled={mutation.isPending} className="h-9 rounded-md bg-brand-500 px-3 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
                {mutation.isPending ? 'Registrando...' : 'Registrar'}
              </button>
            </div>
          </form>
        </div>
      )}
      {notice && (
        <div role="status" className="mt-4 flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-xs text-blue-800 dark:bg-[#12305B] dark:text-[#CFE1FF]">
          <Check className="h-4 w-4" />{notice}
          <button type="button" onClick={() => setNotice('')} className="ml-auto" aria-label="Fechar aviso">×</button>
        </div>
      )}
    </div>
  )
}
