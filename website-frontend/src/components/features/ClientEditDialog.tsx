import { useState } from 'react'
import type { ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ApiError } from '../../services/api'
import { crmQueryKeys, crmService, type ClienteDTO } from '../../services/crmService'
import { BASE_LEGAIS, getBirthDateBounds, isValidCpf } from '../../utils/clientData'
import { ModalShell } from './ModalShell'

const clientEditSchema = z.object({
  nome: z.string().trim().min(2, 'Informe o nome do cliente'),
  telefone: z.string().trim().min(8, 'Informe um telefone válido').max(20, 'Telefone muito longo'),
  email: z.string().trim().min(1, 'O e-mail é obrigatório').email('Informe um e-mail válido'),
  cpfCnpj: z.string().trim().min(1, 'O CPF é obrigatório').refine(isValidCpf, 'Informe um CPF válido'),
  bancoPreferencia: z.string().trim(),
  dataNascimento: z.string().trim()
    .min(1, 'A data de nascimento é obrigatória')
    .refine((value) => value < getBirthDateBounds().max, 'A data de nascimento deve estar no passado')
    .refine((value) => value >= getBirthDateBounds().min, 'A idade deve ser de no máximo 120 anos'),
  whatsappAutorizado: z.boolean(),
  marketingAutorizado: z.boolean(),
  optOut: z.boolean(),
  baseLegal: z.enum(BASE_LEGAIS).or(z.literal('')),
  cidade: z.string().trim(),
  origemLead: z.string().trim().min(1, 'Informe a origem do lead').max(50, 'Origem muito longa'),
}).refine(
  (values) => (!values.whatsappAutorizado && !values.marketingAutorizado) || values.baseLegal !== '',
  { path: ['baseLegal'], message: 'Informe a base legal para registrar a autorização.' },
)

type ClientEditValues = z.infer<typeof clientEditSchema>

interface ClientEditDialogProps {
  client: ClienteDTO
  onClose(): void
  onSaved(): void
}

export function ClientEditDialog({ client, onClose, onSaved }: ClientEditDialogProps) {
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState('')
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<ClientEditValues>({
    resolver: zodResolver(clientEditSchema),
    defaultValues: {
      nome: client.nome,
      telefone: client.telefone,
      email: client.email ?? '',
      cpfCnpj: client.cpfCnpj ?? '',
      bancoPreferencia: client.bancoPreferencia ?? '',
      dataNascimento: client.dataNascimento ?? '',
      whatsappAutorizado: client.whatsappAutorizado,
      marketingAutorizado: client.marketingAutorizado,
      optOut: client.optOut,
      baseLegal: client.baseLegal ?? '',
      cidade: client.cidade ?? '',
      origemLead: client.origemLead,
    },
  })

  async function submit(values: ClientEditValues) {
    setServerError('')
    try {
      await crmService.atualizarCliente(client.id, {
        nome: values.nome,
        telefone: values.telefone,
        email: values.email,
        cpfCnpj: values.cpfCnpj.replace(/\D/g, ''),
        bancoPreferencia: values.bancoPreferencia || undefined,
        dataNascimento: values.dataNascimento,
        whatsappAutorizado: values.whatsappAutorizado,
        marketingAutorizado: values.marketingAutorizado,
        optOut: values.optOut,
        baseLegal: values.baseLegal || undefined,
        cidade: values.cidade || undefined,
        origemLead: values.origemLead,
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.clientes }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.dashboard }),
      ])
      onSaved()
      onClose()
    } catch (error) {
      setServerError(error instanceof ApiError ? error.message : 'Não foi possível salvar as alterações.')
    }
  }

  const optOut = watch('optOut')
  const optOutField = register('optOut')

  return (
    <ModalShell title="Editar cliente" description="Atualize os dados cadastrais do lead." onClose={onClose} size="large">
      <form onSubmit={handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome do cliente" error={errors.nome?.message}>
          <input {...register('nome')} className="field-control" />
        </Field>
        <Field label="Telefone" error={errors.telefone?.message}>
          <input {...register('telefone')} type="tel" inputMode="numeric" autoComplete="tel" className="field-control" />
        </Field>
        <Field label="E-mail" error={errors.email?.message}>
          <input {...register('email')} type="email" autoComplete="email" className="field-control" />
        </Field>
        <Field label="CPF" error={errors.cpfCnpj?.message}>
          <input {...register('cpfCnpj')} inputMode="numeric" maxLength={14} className="field-control" />
        </Field>
        <Field label="Data de nascimento" error={errors.dataNascimento?.message}>
          <input {...register('dataNascimento')} type="date" min={getBirthDateBounds().min} max={getBirthDateBounds().max} className="field-control" />
        </Field>
        <Field label="Base legal" error={errors.baseLegal?.message}>
          <select {...register('baseLegal')} className="field-control">
            <option value="">Selecione uma base legal</option>
            {BASE_LEGAIS.map((baseLegal) => <option key={baseLegal} value={baseLegal}>{baseLegal}</option>)}
          </select>
        </Field>
        <label className="flex items-start gap-2 text-[10px] text-slate-700 dark:text-slate-200">
          <input {...register('whatsappAutorizado')} type="checkbox" className="mt-0.5 accent-brand-500" />
          <span>Autorização para contato por WhatsApp.</span>
        </label>
        <label className="flex items-start gap-2 text-[10px] text-slate-700 dark:text-slate-200">
          <input {...register('marketingAutorizado')} type="checkbox" disabled={optOut} className="mt-0.5 accent-brand-500 disabled:opacity-50" />
          <span>Autorização para comunicações de marketing.</span>
        </label>
        <label className="flex items-start gap-2 text-[10px] text-slate-700 dark:text-slate-200">
          <input
            {...optOutField}
            type="checkbox"
            className="mt-0.5 accent-brand-500"
            onChange={(event) => {
              optOutField.onChange(event)
              if (event.target.checked) {
                setValue('marketingAutorizado', false, { shouldValidate: true })
              }
            }}
          />
          <span>Descadastrado das comunicações de marketing (opt-out).</span>
        </label>
        <Field label="Banco preferencial">
          <input {...register('bancoPreferencia')} className="field-control" />
        </Field>
        <Field label="Cidade e UF">
          <input {...register('cidade')} className="field-control" />
        </Field>
        <Field label="Origem do lead" error={errors.origemLead?.message}>
          <input {...register('origemLead')} className="field-control" />
        </Field>
        {serverError && <p role="alert" className="text-xs text-rose-300 sm:col-span-2">{serverError}</p>}
        <div className="flex gap-3 pt-1 sm:col-span-2">
          <button type="button" onClick={onClose} className="h-10 flex-1 rounded-md border border-slate-300 bg-white text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">Cancelar</button>
          <button type="submit" disabled={isSubmitting} className="h-10 flex-1 rounded-md bg-brand-500 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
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
