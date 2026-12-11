import { apiFetch } from './api'

export type EtapaFunil =
  | 'NOVO_LEAD'
  | 'QUALIFICACAO'
  | 'TEST_RIDE'
  | 'PROPOSTA'
  | 'FECHAMENTO'
  | 'POS_VENDA'

export type PropostaStatus = 'EM_ANALISE' | 'APROVADA' | 'RECUSADA' | 'CONVERTIDA'
export type TestRideStatus = 'AGENDADO' | 'REALIZADO' | 'CANCELADO' | 'NO_SHOW'

export interface ClienteDTO {
  id: string
  nome: string
  telefone: string
  email?: string | null
  cpfCnpj?: string | null
  bancoPreferencia?: string | null
  dataNascimento?: string | null
  cidade?: string | null
  origemLead: string
  etapaFunil: EtapaFunil
  vendedorId?: number | null
  vendedorNome?: string | null
  criadoEm?: string
  atualizadoEm?: string
}

export interface NovoClientePayload {
  nome: string
  telefone: string
  email?: string
  cpfCnpj?: string
  bancoPreferencia?: string
  dataNascimento?: string
  cidade?: string
  origemLead: string
  etapaFunil?: EtapaFunil
}

export interface CatalogoVeiculoDTO {
  id: string
  modelo: string
  categoria: string
  motor?: string | null
  bateria?: string | null
  autonomiaKm: number
  velocidadeMaxKmh: number
  precoSugerido: number
  estoqueDisponivel: number
  observacoes?: string | null
  ativo: boolean
  criadoEm: string
}

export interface TestRideDTO {
  id: string
  clienteId: string
  clienteNome: string
  veiculoId: string
  veiculoModelo: string
  vendedorId: number | null
  vendedorNome: string | null
  dataAgendada: string
  status: TestRideStatus
  observacoes: string | null
  criadoEm: string
}

export interface NovoTestRidePayload {
  clienteId: string
  veiculoId: string
  dataAgendada: string
  observacoes?: string
}

export interface PropostaDTO {
  id: string
  clienteId: string
  clienteNome: string
  clienteCpfCnpj?: string | null
  clienteBancoPreferencia?: string | null
  veiculoId: string
  veiculoModelo: string
  vendedorId: number
  vendedorNome: string
  valorEntrada: number
  parcelas: number
  valorParcela: number
  valorTotal: number
  status: PropostaStatus
  criadoEm: string
}

export interface NovaPropostaPayload {
  clienteId: string
  veiculoId: string
  valorEntrada: number
  parcelas: number
  taxaJurosMensal: number
}

export interface DashboardResumoDTO {
  totalLeads: number
  testRidesAgendados: number
  propostasAbertas: number
  vendasFechadas: number
  faturamentoTotal: number
  funil: Record<EtapaFunil, number>
}

export interface FollowupDTO {
  id: string
  clienteId: string
  clienteNome: string
  vendedorId: number
  vendedorNome: string
  titulo: string
  canal: string
  agendadoPara: string
  concluido: boolean
  criadoEm: string
}

export interface PedidoDTO {
  id: string
  numeroPedido: number | null
  propostaId: string
  clienteId: string
  clienteNome: string
  veiculoId: string
  veiculoModelo: string
  vendedorId: number
  vendedorNome: string
  valorFinal: number
  formaPagamento: string
  statusEntrega: string
  dataFaturamento: string
  dataEntrega: string | null
}

export interface NovoFollowupPayload {
  clienteId: string
  titulo: string
  canal: string
  agendadoPara: string
}

export interface EncerramentoLeadDTO {
  id: string
  clienteId: string | null
  clienteNome: string
  etapaFunil: EtapaFunil
  motivo: string
  justificativa: string
  vendedorId: number
  vendedorNome: string
  criadoEm: string
}

export interface NovoEncerramentoPayload {
  clienteId?: string
  clienteNome: string
  etapaFunil?: EtapaFunil
  motivo: string
  justificativa: string
}

export const crmQueryKeys = {
  clientes: ['crm', 'clientes'] as const,
  catalogo: ['crm', 'catalogo'] as const,
  testRides: ['crm', 'test-rides'] as const,
  propostas: ['crm', 'propostas'] as const,
  dashboard: ['crm', 'dashboard'] as const,
  followups: ['crm', 'followups'] as const,
  encerramentos: ['crm', 'encerramentos'] as const,
}

export const crmService = {
  listarClientes: () => apiFetch<ClienteDTO[]>('/clientes'),

  criarCliente: (payload: NovoClientePayload) =>
    apiFetch<ClienteDTO>('/clientes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  excluirCliente: (clienteId: string) =>
    apiFetch<void>(`/clientes/${encodeURIComponent(clienteId)}`, {
      method: 'DELETE',
    }),

  moverEtapaFunil: (clienteId: string, etapa: EtapaFunil) =>
    apiFetch<ClienteDTO>(`/clientes/${encodeURIComponent(clienteId)}/etapa?etapa=${etapa}`, {
      method: 'PATCH',
    }),

  listarCatalogo: () => apiFetch<CatalogoVeiculoDTO[]>('/catalogo'),

  listarTestRides: () => apiFetch<TestRideDTO[]>('/test-rides'),

  agendarTestRide: (payload: NovoTestRidePayload) =>
    apiFetch<TestRideDTO>('/test-rides', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listarPropostas: () => apiFetch<PropostaDTO[]>('/propostas'),

  gerarProposta: (payload: NovaPropostaPayload) =>
    apiFetch<PropostaDTO>('/propostas', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  obterResumoDashboard: () =>
    apiFetch<DashboardResumoDTO>('/dashboard/resumo'),

  listarFollowups: () =>
    apiFetch<FollowupDTO[]>('/followups'),

  listarPedidos: () =>
    apiFetch<PedidoDTO[]>('/pedidos'),

  fecharPedido: (propostaId: string, formaPagamento: string) =>
    apiFetch<PedidoDTO>(`/pedidos/fechar?propostaId=${encodeURIComponent(propostaId)}&formaPagamento=${encodeURIComponent(formaPagamento)}`, {
      method: 'POST',
    }),

  criarFollowup: (payload: NovoFollowupPayload) =>
    apiFetch<FollowupDTO>('/followups', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  concluirFollowup: (followupId: string) =>
    apiFetch<FollowupDTO>(`/followups/${encodeURIComponent(followupId)}/concluir`, {
      method: 'PATCH',
    }),

  listarEncerramentos: () =>
    apiFetch<EncerramentoLeadDTO[]>('/encerramentos'),

  registrarEncerramento: (payload: NovoEncerramentoPayload) =>
    apiFetch<EncerramentoLeadDTO>('/encerramentos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listarAniversariantes: () =>
    apiFetch<ClienteDTO[]>('/clientes/aniversariantes'),
}
