import { Check, ImagePlus, Save } from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { asset } from '../utils/asset'
import { crmService, type ConfiguracaoLojaDTO } from '../services/crmService'

export function StoreSettingsPage() {
const [logo, setLogo] = useState(asset('aima-motors-logo.png'))
const [notice, setNotice] = useState('')
const [configuracao, setConfiguracao] = useState<ConfiguracaoLojaDTO | null>(null)
const [loadingRules, setLoadingRules] = useState(true)
const [savingRules, setSavingRules] = useState(false)
const [rulesError, setRulesError] = useState('')
const [rulesNotice, setRulesNotice] = useState('')

  useEffect(() => {
    let active = true
    void crmService.obterConfiguracaoLoja()
      .then((data) => {
        if (active) setConfiguracao(data)
      })
      .catch((error: unknown) => {
        if (active) setRulesError(error instanceof Error ? error.message : 'Não foi possível carregar as regras.')
      })
      .finally(() => {
        if (active) setLoadingRules(false)
      })
    return () => {
      active = false
    }
  }, [])

  function handleLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) setLogo(URL.createObjectURL(file))
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('Dados da loja atualizados com sucesso.')
  }

  async function saveRules(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!configuracao) return
    setSavingRules(true)
    setRulesError('')
    try {
      const saved = await crmService.salvarConfiguracaoLoja(configuracao)
      setConfiguracao(saved)
      setRulesNotice('Regras operacionais atualizadas.')
    } catch (error) {
      setRulesError(error instanceof Error ? error.message : 'Não foi possível salvar as regras.')
    } finally {
      setSavingRules(false)
    }
  }

  function updateRule(field: keyof ConfiguracaoLojaDTO, value: string) {
    const numericValue = Number(value)
    setConfiguracao((current) => current ? { ...current, [field]: numericValue } : current)
  }

  return (
    <div className="mx-auto max-w-[900px]">
      <header>
        <h1 className="font-heading text-[28px] font-semibold tracking-tight">Dados da loja</h1>
        <p className="mt-1 text-sm text-slate-400">Alterações usadas nas informações públicas e operacionais da loja.</p>
      </header>

      <section className="mt-7 rounded-xl bg-elevated p-5">
        <h2 className="text-base font-semibold">Regras operacionais</h2>
        <p className="mt-1 text-xs text-slate-400">Limites comerciais, reserva e prazos de atendimento.</p>
        {rulesError && <p role="alert" className="mt-4 rounded-lg bg-rose-950/60 px-4 py-3 text-xs text-rose-200">{rulesError}</p>}
        {loadingRules ? (
          <p role="status" className="mt-4 text-xs text-slate-400">Carregando regras...</p>
        ) : configuracao && (
          <form onSubmit={(event) => void saveRules(event)} className="mt-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <RuleField label="Alçada de desconto (%)" value={configuracao.descontoAlcadaPct} onChange={(value) => updateRule('descontoAlcadaPct', value)} min={0} max={100} />
              <RuleField label="Validade da proposta (dias)" value={configuracao.validadePropostaDias} onChange={(value) => updateRule('validadePropostaDias', value)} min={1} />
              <RuleField label="Prazo de reserva (dias)" value={configuracao.prazoReservaDias} onChange={(value) => updateRule('prazoReservaDias', value)} min={1} />
              <RuleField label="SLA da primeira resposta (min)" value={configuracao.slaPrimeiraRespostaMin} onChange={(value) => updateRule('slaPrimeiraRespostaMin', value)} min={1} />
              <RuleField label="SLA prioridade P1 (horas)" value={configuracao.slaP1Horas} onChange={(value) => updateRule('slaP1Horas', value)} min={1} />
              <RuleField label="SLA prioridade P2 (horas)" value={configuracao.slaP2Horas} onChange={(value) => updateRule('slaP2Horas', value)} min={1} />
              <RuleField label="SLA prioridade P3 (horas)" value={configuracao.slaP3Horas} onChange={(value) => updateRule('slaP3Horas', value)} min={1} />
            </div>
            <footer className="mt-5 flex items-center justify-between">
              {rulesNotice ? <p role="status" className="flex items-center gap-2 text-[10px] text-emerald-300"><Check className="h-4 w-4" />{rulesNotice}</p> : <span />}
              <button type="submit" disabled={savingRules} className="flex h-10 items-center gap-2 rounded-md bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
                <Save className="h-4 w-4" />{savingRules ? 'Salvando...' : 'Salvar regras'}
              </button>
            </footer>
          </form>
        )}
      </section>

      <form onSubmit={save} className="mt-7">
        <section className="rounded-xl bg-elevated p-5">
          <h2 className="text-base font-semibold">Identificação</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-[150px_minmax(0,1fr)]">
            <div>
              <p className="mb-2 text-[10px] text-slate-300">Logo da loja</p>
              <label className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#40516A] bg-raised text-slate-400 hover:border-brand-500">
                {logo ? (
                  <img src={logo} alt="Logo da loja" className="h-24 w-24 rounded-full object-cover" />
                ) : (
                  <>
                    <ImagePlus className="h-5 w-5" />
                    <span className="mt-2 text-[9px]">Enviar imagem</span>
                  </>
                )}
                <input type="file" accept="image/*" onChange={handleLogo} className="hidden" />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-[10px] text-slate-300">
                Nome da loja *
                <input defaultValue="ALL MOTORS Brasil" required className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs text-slate-100" />
              </label>
              <label className="text-[10px] text-slate-300">
                CNPJ *
                <input defaultValue="12.345.678/0001-90" required className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs text-slate-100" />
              </label>
              <label className="text-[10px] text-slate-300 sm:col-span-2">
                Endereço
                <input defaultValue="Av. Conselheiro Aguiar, 2000 - Piedade" className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs text-slate-100" />
              </label>
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-xl bg-elevated p-5">
          <h2 className="text-base font-semibold">Contato e funcionamento</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-[10px] text-slate-300">
              Telefone
              <input defaultValue="(81) 99999-0000" className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs text-slate-100" />
            </label>
            <label className="text-[10px] text-slate-300">
              E-mail
              <input defaultValue="contato@allmotorsbrasil.com.br" type="email" className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs text-slate-100" />
            </label>
            <label className="text-[10px] text-slate-300">
              Horário de funcionamento
              <input defaultValue="Segunda a sábado, 08h às 18h" className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs text-slate-100" />
            </label>
            <label className="text-[10px] text-slate-300">
              Cidade / UF
              <input defaultValue="Jaboatão dos Guararapes, PE" className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs text-slate-100" />
            </label>
          </div>
        </section>

        <footer className="mt-5 flex items-center justify-between">
          {notice ? (
            <p role="status" className="flex items-center gap-2 text-[10px] text-emerald-300"><Check className="h-4 w-4" />{notice}</p>
          ) : <span />}
          <button type="submit" className="flex h-10 items-center gap-2 rounded-md bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-700">
            <Save className="h-4 w-4" />Salvar alterações
          </button>
        </footer>
      </form>
    </div>
  )
}

function RuleField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max?: number
  onChange(value: string): void
}) {
  return (
    <label className="text-[10px] text-slate-300">
      {label}
      <input
        type="number"
        required
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 w-full rounded-md border border-[#26354D] bg-raised px-3 text-xs text-slate-100"
      />
    </label>
  )
}
