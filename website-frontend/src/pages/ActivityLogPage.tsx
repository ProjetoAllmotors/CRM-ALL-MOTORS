import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import { crmService, TIPOS_ATIVIDADE, type AtividadeVendedorDTO, type TipoAtividade, type VendedorAtividadeDTO } from '../services/crmService'

const tipoLabels: Record<TipoAtividade, string> = {
  LEAD_CRIADO: 'Lead criado',
  LEAD_EDITADO: 'Lead editado',
  ETAPA_ALTERADA: 'Etapa alterada',
  LEAD_EXCLUIDO: 'Lead excluído',
  PROPOSTA_CRIADA: 'Proposta criada',
  PROPOSTA_ATUALIZADA: 'Proposta atualizada',
  PROPOSTA_ACEITA: 'Proposta aprovada',
  PEDIDO_CRIADO: 'Pedido criado',
  PEDIDO_ATUALIZADO: 'Pedido atualizado',
  TEST_RIDE_AGENDADO: 'Test Ride agendado',
  TEST_RIDE_ATUALIZADO: 'Test Ride atualizado',
  FOLLOWUP_CRIADO: 'Follow-up criado',
  FOLLOWUP_CONCLUIDO: 'Follow-up concluído',
  ENCERRAMENTO_REGISTRADO: 'Encerramento registrado',
  CONSENTIMENTO_ALTERADO: 'Consentimento alterado',
}

export function ActivityLogPage() {
  const [atividades, setAtividades] = useState<AtividadeVendedorDTO[]>([])
  const [vendedores, setVendedores] = useState<VendedorAtividadeDTO[]>([])
  const [usuarioId, setUsuarioId] = useState('')
  const [tipoEvento, setTipoEvento] = useState<TipoAtividade | ''>('')
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [pagina, setPagina] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)
  const [totalPaginas, setTotalPaginas] = useState(0)
  const [totalElementos, setTotalElementos] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ativo = true
    void crmService.listarVendedoresParaAtividades()
      .then((resultado) => {
        if (ativo) setVendedores(resultado.conteudo)
      })
      .catch((cause: unknown) => {
        if (ativo) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar os vendedores.')
      })
    return () => {
      ativo = false
    }
  }, [])

  useEffect(() => {
    let ativo = true
    setLoading(true)
    setError('')
    if (dataInicio && dataFim && dataInicio > dataFim) {
      setError('A data inicial deve ser anterior ou igual à data final.')
      setAtividades([])
      setLoading(false)
      return
    }
    void crmService.listarAtividades({
      usuarioId: usuarioId ? Number(usuarioId) : undefined,
      tipoEvento: tipoEvento || undefined,
      dataInicio: dataInicio ? new Date(`${dataInicio}T00:00:00.000`).toISOString() : undefined,
      dataFim: dataFim ? new Date(`${dataFim}T23:59:59.999`).toISOString() : undefined,
      pagina,
    })
      .then((resultado) => {
        if (!ativo) return
        setAtividades(resultado.conteudo)
        setTotalPaginas(resultado.totalPaginas)
        setTotalElementos(resultado.totalElementos)
      })
      .catch((cause: unknown) => {
        if (ativo) setError(cause instanceof Error ? cause.message : 'Não foi possível carregar as atividades.')
      })
      .finally(() => {
        if (ativo) setLoading(false)
      })
    return () => {
      ativo = false
    }
  }, [usuarioId, tipoEvento, dataInicio, dataFim, pagina, refreshKey])

  function limparFiltros() {
    setUsuarioId('')
    setTipoEvento('')
    setDataInicio('')
    setDataFim('')
    setPagina(0)
  }

  return (
    <div className="mx-auto max-w-[1400px]">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight">Registro de atividades</h1>
          <p className="mt-1 text-sm text-slate-400">Histórico imutável de ações comerciais por vendedor.</p>
        </div>
        <button type="button" onClick={() => setRefreshKey((current) => current + 1)} className="flex h-9 items-center gap-2 self-start rounded-lg border border-border px-3 text-xs text-ink hover:bg-soft">
          <RefreshCw className="h-3.5 w-3.5" />Atualizar
        </button>
      </header>

      <section aria-label="Filtros de atividades" className="mt-6 grid gap-3 rounded-xl bg-elevated p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-[10px] text-slate-400">
          Vendedor
          <select value={usuarioId} onChange={(event) => { setUsuarioId(event.target.value); setPagina(0) }} className="mt-1.5 h-9 w-full rounded-md border border-[#26354D] bg-raised px-2 text-xs text-ink">
            <option value="">Todos</option>
            {vendedores.map((vendedor) => <option key={vendedor.id} value={vendedor.id}>{vendedor.nome}</option>)}
          </select>
        </label>
        <label className="text-[10px] text-slate-400">
          Tipo de atividade
          <select value={tipoEvento} onChange={(event) => { setTipoEvento(event.target.value as TipoAtividade | ''); setPagina(0) }} className="mt-1.5 h-9 w-full rounded-md border border-[#26354D] bg-raised px-2 text-xs text-ink">
            <option value="">Todos</option>
            {TIPOS_ATIVIDADE.map((tipo) => <option key={tipo} value={tipo}>{tipoLabels[tipo]}</option>)}
          </select>
        </label>
        <label className="text-[10px] text-slate-400">
          Data inicial
          <input type="date" value={dataInicio} onChange={(event) => { setDataInicio(event.target.value); setPagina(0) }} className="mt-1.5 h-9 w-full rounded-md border border-[#26354D] bg-raised px-2 text-xs text-ink" />
        </label>
        <label className="text-[10px] text-slate-400">
          Data final
          <input type="date" value={dataFim} onChange={(event) => { setDataFim(event.target.value); setPagina(0) }} className="mt-1.5 h-9 w-full rounded-md border border-[#26354D] bg-raised px-2 text-xs text-ink" />
        </label>
        <button type="button" onClick={limparFiltros} className="h-9 self-end justify-self-start rounded-md px-3 text-[10px] text-slate-300 hover:bg-raised">Limpar filtros</button>
      </section>

      {error && <p role="alert" className="mt-4 rounded-lg bg-rose-950/60 px-4 py-3 text-xs text-rose-200">{error}</p>}

      <section className="mt-5 overflow-hidden rounded-xl bg-elevated">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="border-b border-border text-[9px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Data</th>
                <th className="px-4 py-3 font-semibold">Vendedor</th>
                <th className="px-4 py-3 font-semibold">Atividade</th>
                <th className="px-4 py-3 font-semibold">Cliente</th>
                <th className="px-4 py-3 font-semibold">Registro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {atividades.map((atividade) => (
                <tr key={atividade.id} className="text-[11px] hover:bg-raised">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-300">{formatarData(atividade.criadoEm)}</td>
                  <td className="px-4 py-3 font-semibold">{atividade.usuarioNome}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium">{tipoLabels[atividade.tipoEvento]}</span>
                    <span className="mt-1 block text-[10px] text-slate-400">{atividade.descricao}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{atividade.clienteNome ?? '—'}</td>
                  <td className="px-4 py-3 text-slate-400">{atividade.entidadeOrigem} · {atividade.entidadeId}</td>
                </tr>
              ))}
              {!loading && atividades.length === 0 && <tr><td colSpan={5} className="px-4 py-7 text-center text-xs text-slate-400">Nenhuma atividade encontrada.</td></tr>}
            </tbody>
          </table>
        </div>
        <footer className="flex items-center justify-between border-t border-border px-4 py-3 text-[10px] text-slate-400">
          <span>{loading ? 'Carregando atividades...' : `${totalElementos} registro(s)`}</span>
          <div className="flex items-center gap-3">
            <span>Página {totalPaginas === 0 ? 0 : pagina + 1} de {totalPaginas}</span>
            <button type="button" aria-label="Página anterior" disabled={pagina === 0 || loading} onClick={() => setPagina((current) => current - 1)} className="rounded p-1 hover:bg-raised disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" aria-label="Próxima página" disabled={pagina + 1 >= totalPaginas || loading} onClick={() => setPagina((current) => current + 1)} className="rounded p-1 hover:bg-raised disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </section>
    </div>
  )
}

function formatarData(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date).replace(',', '')
}
