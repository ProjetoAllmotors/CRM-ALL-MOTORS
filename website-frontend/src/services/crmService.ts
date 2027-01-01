import { apiFetch } from './api'
import type { ProfilePermissionsDTO, UserProfile } from '../auth/permissions'
import type { BaseLegal } from '../utils/clientData'

export interface UsuarioDTO {
  id: number
  nome: string
  email: string
  perfil: UserProfile
  telefone: string | null
  ativo: boolean
  criadoEm: string
  alteradoEm: string | null
}

export interface UsuarioPageDTO {
  conteudo: UsuarioDTO[]
  pagina: number
  tamanho: number
  totalElementos: number
  totalPaginas: number
}

export interface VendedorAtividadeDTO {
  id: number
  nome: string
}

export interface VendedorAtividadePageDTO {
  conteudo: VendedorAtividadeDTO[]
  pagina: number
  tamanho: number
  totalElementos: number
  totalPaginas: number
}

export const TIPOS_ATIVIDADE = [
  'LEAD_CRIADO',
  'LEAD_EDITADO',
  'ETAPA_ALTERADA',
  'LEAD_EXCLUIDO',
  'PROPOSTA_CRIADA',
  'PROPOSTA_ATUALIZADA',
  'PROPOSTA_ACEITA',
  'PEDIDO_CRIADO',
  'PEDIDO_ATUALIZADO',
  'TEST_RIDE_AGENDADO',
  'TEST_RIDE_ATUALIZADO',
  'FOLLOWUP_CRIADO',
  'FOLLOWUP_CONCLUIDO',
  'ENCERRAMENTO_REGISTRADO',
  'CONSENTIMENTO_ALTERADO',
] as const

export type TipoAtividade = typeof TIPOS_ATIVIDADE[number]

export interface AtividadeVendedorDTO {
  id: number
  usuarioId: number
  usuarioNome: string
  clienteId: string | null
  clienteNome: string | null
  tipoEvento: TipoAtividade
  entidadeOrigem: string
  entidadeId: string
  descricao: string
  metadataJson: Record<string, unknown> | null
  visivelTimeline: boolean
  criadoEm: string
}

export interface AtividadeVendedorPageDTO {
  conteudo: AtividadeVendedorDTO[]
  pagina: number
  tamanho: number
  totalElementos: number
  totalPaginas: number
}

export interface NovoUsuarioPayload {
  nome: string
  email: string
  senha: string
  perfil: UserProfile
  telefone?: string
}

export interface AtualizarUsuarioPayload {
  nome: string
  email: string
  perfil: UserProfile
  telefone?: string | null
}

export interface ConfiguracaoLojaDTO {
  descontoAlcadaPct: number
  validadePropostaDias: number
  prazoReservaDias: number
  slaPrimeiraRespostaMin: number
  slaP1Horas: number
  slaP2Horas: number
  slaP3Horas: number
}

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
  whatsappAutorizado: boolean
  whatsappAutorizadoEm: string | null
  whatsappOrigemAceite: string | null
  baseLegal: BaseLegal | null
  marketingAutorizado: boolean
  marketingAutorizadoEm: string | null
  optOut: boolean
  optOutEm: string | null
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
  email: string
  cpfCnpj: string
  bancoPreferencia?: string
  dataNascimento: string
  whatsappAutorizado: boolean
  marketingAutorizado: boolean
  optOut?: boolean
  baseLegal?: BaseLegal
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
  listarUsuarios: () =>
    apiFetch<UsuarioPageDTO>('/usuarios?page=0&size=100&sort=nome,asc'),

  listarVendedoresParaAtividades: () =>
    apiFetch<VendedorAtividadePageDTO>('/usuarios?incluirInativos=true&page=0&size=100&sort=nome,asc'),

  listarAtividades: (filtros: {
    usuarioId?: number
    tipoEvento?: TipoAtividade
    dataInicio?: string
    dataFim?: string
    pagina: number
    tamanho?: number
  }) => {
    const params = new URLSearchParams({
      page: String(filtros.pagina),
      size: String(filtros.tamanho ?? 20),
    })
    if (filtros.usuarioId !== undefined) params.set('usuarioId', String(filtros.usuarioId))
    if (filtros.tipoEvento) params.set('tipoEvento', filtros.tipoEvento)
    if (filtros.dataInicio) params.set('dataInicio', filtros.dataInicio)
    if (filtros.dataFim) params.set('dataFim', filtros.dataFim)
    params.append('sort', 'criadoEm,desc')
    params.append('sort', 'id,desc')
    return apiFetch<AtividadeVendedorPageDTO>(`/atividades?${params.toString()}`)
  },

  criarUsuario: (payload: NovoUsuarioPayload) =>
    apiFetch<UsuarioDTO>('/usuarios', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  atualizarUsuario: (id: number, payload: AtualizarUsuarioPayload) =>
    apiFetch<UsuarioDTO>(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  alterarStatusUsuario: (id: number, ativo: boolean) =>
    apiFetch<UsuarioDTO>(`/usuarios/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ ativo }),
    }),

  listarPermissoesPerfis: () =>
    apiFetch<ProfilePermissionsDTO[]>('/permissoes'),

  atualizarPermissoesPerfil: (perfil: UserProfile, permissoes: ProfilePermissionsDTO) =>
    apiFetch<ProfilePermissionsDTO>(`/permissoes/${perfil}`, {
      method: 'PUT',
      body: JSON.stringify({
        somenteProprios: permissoes.somenteProprios,
        permissoes: permissoes.permissoes,
      }),
    }),

  obterConfiguracaoLoja: () =>
    apiFetch<ConfiguracaoLojaDTO>('/configuracao-loja'),

  salvarConfiguracaoLoja: (configuracao: ConfiguracaoLojaDTO) =>
    apiFetch<ConfiguracaoLojaDTO>('/configuracao-loja', {
      method: 'PUT',
      body: JSON.stringify(configuracao),
    }),

  listarClientes: () => apiFetch<ClienteDTO[]>('/clientes'),

  criarCliente: (payload: NovoClientePayload) =>
    apiFetch<ClienteDTO>('/clientes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  atualizarCliente: (clienteId: string, payload: NovoClientePayload) =>
    apiFetch<ClienteDTO>(`/clientes/${encodeURIComponent(clienteId)}`, {
      method: 'PUT',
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
