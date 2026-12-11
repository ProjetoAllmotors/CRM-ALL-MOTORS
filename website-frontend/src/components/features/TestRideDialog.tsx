import { useForm } from 'react-hook-form'
import type { ReactNode } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { AlertTriangle } from 'lucide-react'
import { ModalShell } from './ModalShell'
import type { RideDetails } from './QuickActionDialog'
import { ApiError } from '../../services/api'
import { crmQueryKeys, crmService } from '../../services/crmService'

const rideSchema = z.object({
  clienteId: z.string().uuid('Selecione um cliente'),
  veiculoId: z.string().uuid('Selecione um veículo'),
  date: z.string().min(1, 'Informe uma data'),
  time: z.string().min(1, 'Informe um horário'),
  licenseReviewed: z.boolean().refine((value) => value, 'Confirme a validação da habilitação'),
  termsAccepted: z.boolean().refine((value) => value, 'Confirme o aceite do termo'),
})

type RideFormValues = z.infer<typeof rideSchema>

interface TestRideDialogProps {
  onClose(): void
  onSuccess(details: RideDetails): void
  initialVehicleId?: string
}

export function TestRideDialog({ onClose, onSuccess, initialVehicleId }: TestRideDialogProps) {
  const queryClient = useQueryClient()
  const clientsQuery = useQuery({ queryKey: crmQueryKeys.clientes, queryFn: crmService.listarClientes })
  const catalogQuery = useQuery({ queryKey: crmQueryKeys.catalogo, queryFn: crmService.listarCatalogo })
  const clients = clientsQuery.data ?? []
  const vehicles = (catalogQuery.data ?? []).filter((vehicle) => vehicle.ativo)
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<RideFormValues>({
    resolver: zodResolver(rideSchema),
    defaultValues: {
      clienteId: '',
      veiculoId: initialVehicleId ?? '',
      date: '',
      time: '14:30',
      licenseReviewed: false,
      termsAccepted: false,
    },
  })

  async function submit(values: RideFormValues) {
    const cliente = clients.find((candidate) => candidate.id === values.clienteId)
    const veiculo = vehicles.find((candidate) => candidate.id === values.veiculoId)
    if (!cliente || !veiculo) {
      setError('root.serverError', { type: 'server', message: 'Selecione um cliente e um veículo disponíveis.' })
      return
    }

    const [year, month, day] = values.date.split('-')
    try {
      await crmService.agendarTestRide({
        clienteId: cliente.id,
        veiculoId: veiculo.id,
        dataAgendada: `${values.date}T${values.time}:00`,
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.clientes }),
        queryClient.invalidateQueries({ queryKey: crmQueryKeys.testRides }),
      ])
      onSuccess({
        customer: cliente.nome,
        city: cliente.cidade || 'Loja All Motors',
        date: `${day}/${month}/${year}`,
        time: values.time,
        vehicle: veiculo.modelo,
      })
    } catch (error) {
      setError('root.serverError', {
        type: 'server',
        message: error instanceof ApiError ? error.message : 'Não foi possível agendar o test ride. Tente novamente.',
      })
    }
  }

  return (
    <ModalShell title="Agendar Test-Ride" description="Uma experiência segura começa com uma boa triagem." onClose={onClose} size="large">
      <form onSubmit={handleSubmit(submit)} className="space-y-3">
        <Field label="Cliente" error={errors.clienteId?.message}>
          <select {...register('clienteId')} className="field-control" disabled={clientsQuery.isLoading || clients.length === 0}>
            <option value="">Selecione um cliente</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.nome}{client.cidade ? ` · ${client.cidade}` : ''}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Data" error={errors.date?.message}><input type="date" {...register('date')} className="field-control" /></Field>
          <Field label="Horário" error={errors.time?.message}><input type="time" {...register('time')} className="field-control" /></Field>
        </div>
        <Field label="Veículo demo" error={errors.veiculoId?.message}>
          <select {...register('veiculoId')} className="field-control" disabled={catalogQuery.isLoading || vehicles.length === 0}>
            <option value="">Selecione um veículo</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.modelo} · {vehicle.estoqueDisponivel} em estoque
              </option>
            ))}
          </select>
        </Field>
        {(clientsQuery.isError || catalogQuery.isError) && (
          <p role="alert" className="text-[10px] text-rose-300">Não foi possível carregar clientes ou veículos. Tente novamente.</p>
        )}
        {clientsQuery.isSuccess && clients.length === 0 && (
          <p className="text-[10px] text-amber-300">Cadastre um cliente antes de agendar um test ride.</p>
        )}
        {catalogQuery.isSuccess && vehicles.length === 0 && (
          <p className="text-[10px] text-amber-300">Não há veículos ativos no catálogo.</p>
        )}

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-warning/30 dark:bg-[#2D2616]">
          <div className="flex items-center gap-2 text-warning">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <p className="text-[10px] font-semibold">CNH A ou ACC obrigatória para ciclomotor</p>
          </div>
          <p className="mt-2 text-[9px] leading-relaxed text-amber-800 dark:text-amber-100/70">Não libere a saída antes de conferir os documentos e o termo de responsabilidade.</p>
          <label className="mt-3 flex items-start gap-2 text-[9px] text-slate-700 dark:text-slate-200">
            <input type="checkbox" {...register('licenseReviewed')} className="mt-0.5 accent-brand-500" />
            CNH A ou ACC conferida para esta categoria
          </label>
          {errors.licenseReviewed && <p className="mt-1 text-[9px] text-amber-300">{errors.licenseReviewed.message}</p>}
          <label className="mt-2 flex items-start gap-2 text-[9px] text-slate-700 dark:text-slate-200">
            <input type="checkbox" {...register('termsAccepted')} className="mt-0.5 accent-brand-500" />
            Termo de responsabilidade revisado e aceito
          </label>
          {errors.termsAccepted && <p className="mt-1 text-[9px] text-amber-300">{errors.termsAccepted.message}</p>}
        </div>
        {errors.root?.serverError && <p role="alert" className="text-[10px] text-rose-300">{errors.root.serverError.message}</p>}
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="h-10 flex-1 rounded-md border border-slate-300 bg-white text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">Cancelar</button>
          <button type="submit" disabled={isSubmitting || clients.length === 0 || vehicles.length === 0} className="h-10 flex-1 rounded-md bg-brand-500 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
            {isSubmitting ? 'Agendando...' : 'Confirmar agendamento'}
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
