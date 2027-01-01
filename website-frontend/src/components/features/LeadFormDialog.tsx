import { useForm } from 'react-hook-form'
import type { ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { ModalShell } from './ModalShell'
import type { LeadDetails } from './QuickActionDialog'
import { ApiError } from '../../services/api'
import { crmQueryKeys, crmService, type EtapaFunil } from '../../services/crmService'
import { BASE_LEGAIS, getBirthDateBounds, isValidCpf } from '../../utils/clientData'

const leadSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome do lead'),
  phone: z.string().trim().min(8, 'Informe um telefone válido').max(20, 'Telefone muito longo'),
  email: z.string().trim().min(1, 'O e-mail é obrigatório').email('Informe um e-mail válido'),
  cpfCnpj: z.string().trim().min(1, 'O CPF é obrigatório').refine(isValidCpf, 'Informe um CPF válido'),
  bancoPreferencia: z.string().trim().optional(),
  birthDate: z.string().trim()
    .min(1, 'A data de nascimento é obrigatória')
    .refine((value) => value < getBirthDateBounds().max, 'A data de nascimento deve estar no passado')
    .refine((value) => value >= getBirthDateBounds().min, 'A idade deve ser de no máximo 120 anos'),
  whatsappAutorizado: z.boolean(),
  marketingAutorizado: z.boolean(),
  baseLegal: z.enum(BASE_LEGAIS).or(z.literal('')),
  city: z.string().trim().min(2, 'Informe a cidade e o estado'),
}).refine(
  (values) => (!values.whatsappAutorizado && !values.marketingAutorizado) || values.baseLegal !== '',
  { path: ['baseLegal'], message: 'Informe a base legal para registrar a autorização.' },
)

type LeadFormValues = z.infer<typeof leadSchema>

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits ? `(${digits}` : ''
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

function formatCpf(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

interface LeadFormDialogProps {
  initialStage?: EtapaFunil
  onClose(): void
  onSuccess(details: LeadDetails): void
}

export function LeadFormDialog({ initialStage = 'NOVO_LEAD', onClose, onSuccess }: LeadFormDialogProps) {
  const queryClient = useQueryClient()
  const { register, handleSubmit, setError, setValue, formState: { errors, isSubmitting } } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      cpfCnpj: '',
      bancoPreferencia: '',
      birthDate: '',
      whatsappAutorizado: false,
      marketingAutorizado: false,
      baseLegal: '',
      city: '',
    },
  })

  async function submit(values: LeadFormValues) {
    try {
      await crmService.criarCliente({
        nome: values.name,
        telefone: values.phone,
        email: values.email.trim(),
        cpfCnpj: values.cpfCnpj.replace(/\D/g, ''),
        bancoPreferencia: values.bancoPreferencia || undefined,
        dataNascimento: values.birthDate,
        whatsappAutorizado: values.whatsappAutorizado,
        marketingAutorizado: values.marketingAutorizado,
        baseLegal: values.baseLegal || undefined,
        cidade: values.city,
        origemLead: 'SITE',
        etapaFunil: initialStage,
      })
      await queryClient.invalidateQueries({ queryKey: crmQueryKeys.clientes })
      await queryClient.invalidateQueries({ queryKey: crmQueryKeys.dashboard })
      onSuccess({
        name: values.name,
        city: values.city,
      })
    } catch (error) {
      setError('root.serverError', {
        type: 'server',
        message: error instanceof ApiError ? error.message : 'Não foi possível salvar o lead. Tente novamente.',
      })
    }
  }

  return (
    <ModalShell title="Novo Lead" description="Registre uma oportunidade para a rede All Motors." onClose={onClose}>
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <Field label="Nome do cliente" error={errors.name?.message}>
          <input {...register('name')} placeholder="Ex.: Fernanda Rocha" className="field-control" />
        </Field>
        <Field label="Telefone" error={errors.phone?.message}>
          <input
            {...register('phone')}
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="(81) 99999-0000"
            maxLength={15}
            onChange={(event) => setValue('phone', formatPhone(event.target.value), { shouldValidate: true })}
            className="field-control"
          />
        </Field>
        <Field label="E-mail" error={errors.email?.message}>
          <input {...register('email')} type="email" autoComplete="email" placeholder="cliente@exemplo.com" className="field-control" />
        </Field>
        <Field label="CPF" error={errors.cpfCnpj?.message}>
          <input
            {...register('cpfCnpj')}
            inputMode="numeric"
            placeholder="000.000.000-00"
            maxLength={14}
            onChange={(event) => setValue('cpfCnpj', formatCpf(event.target.value), { shouldValidate: true })}
            className="field-control"
          />
        </Field>
        <Field label="Banco preferencial (opcional)" error={errors.bancoPreferencia?.message}>
          <input {...register('bancoPreferencia')} placeholder="Ex.: Banco do Brasil" className="field-control" />
        </Field>
        <Field label="Data de nascimento" error={errors.birthDate?.message}>
          <input {...register('birthDate')} type="date" min={getBirthDateBounds().min} max={getBirthDateBounds().max} className="field-control" />
        </Field>
        <label className="flex items-start gap-2 text-[10px] text-slate-700 dark:text-slate-200">
          <input {...register('whatsappAutorizado')} type="checkbox" className="mt-0.5 accent-brand-500" />
          <span>Autorizo o contato comigo por WhatsApp.</span>
        </label>
        <label className="flex items-start gap-2 text-[10px] text-slate-700 dark:text-slate-200">
          <input {...register('marketingAutorizado')} type="checkbox" className="mt-0.5 accent-brand-500" />
          <span>Autorizo o recebimento de comunicações de marketing.</span>
        </label>
        <Field label="Base legal (necessária quando houver autorização)" error={errors.baseLegal?.message}>
          <select {...register('baseLegal')} className="field-control">
            <option value="">Selecione uma base legal</option>
            {BASE_LEGAIS.map((baseLegal) => <option key={baseLegal} value={baseLegal}>{baseLegal}</option>)}
          </select>
        </Field>
        <Field label="Cidade e UF" error={errors.city?.message}>
          <input {...register('city')} placeholder="Ex.: Recife, PE" className="field-control" />
        </Field>
        {errors.root?.serverError && <p role="alert" className="text-[10px] text-rose-300">{errors.root.serverError.message}</p>}
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="h-10 flex-1 rounded-md border border-slate-300 bg-white text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">Cancelar</button>
          <button type="submit" disabled={isSubmitting} className="h-10 flex-1 rounded-md bg-brand-500 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {isSubmitting ? 'Salvando...' : 'Criar Lead'}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-medium text-slate-700 dark:text-slate-200">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[9px] text-rose-300">{error}</span>}
    </label>
  )
}
