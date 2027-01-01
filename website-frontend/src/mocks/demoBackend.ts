import type { AuthenticatedUser, LoginResponse } from '../services/api'
import { DEFAULT_PROFILE_PERMISSIONS } from '../auth/permissions'
import { getBirthDateBounds, isValidCpf } from '../utils/clientData'
import { BASE_LEGAIS } from '../utils/clientData'
import type {
    AtualizarUsuarioPayload,
    AtividadeVendedorDTO,
    AtividadeVendedorPageDTO,
    CatalogoVeiculoDTO,
    ClienteDTO,
    ConfiguracaoLojaDTO,
    DashboardResumoDTO,
    EncerramentoLeadDTO,
    EtapaFunil,
    FollowupDTO,
    NovaPropostaPayload,
    NovoClientePayload,
    NovoEncerramentoPayload,
    NovoFollowupPayload,
    NovoTestRidePayload,
    PedidoDTO,
    PropostaDTO,
    TestRideDTO,
    UsuarioDTO,
    UsuarioPageDTO,
    VendedorAtividadePageDTO,
    TipoAtividade,
} from '../services/crmService'

const demoAdminPermissions = DEFAULT_PROFILE_PERMISSIONS[0]

export const DEMO_USER: AuthenticatedUser = {
  id: 1,
  nome: 'Arthur Mendes (Demo)',
  email: 'demo@aimamotors.com.br',
  perfil: 'ADMIN',
  somenteProprios: demoAdminPermissions.somenteProprios,
  permissoes: demoAdminPermissions.permissoes,
}

export const DEMO_LOGIN_RESPONSE: LoginResponse = {
  token: 'demo-jwt-token',
  tipo: 'Bearer',
  usuario: DEMO_USER,
}

const hoje = new Date().toISOString()
const amanha = new Date(Date.now() + 86_400_000).toISOString()
const ontem = new Date(Date.now() - 86_400_000).toISOString()

const state = {
  permissoes: DEFAULT_PROFILE_PERMISSIONS.map((profile) => ({
    ...profile,
    permissoes: { ...profile.permissoes },
  })),
  configuracaoLoja: {
    descontoAlcadaPct: 5,
    validadePropostaDias: 7,
    prazoReservaDias: 3,
    slaPrimeiraRespostaMin: 10,
    slaP1Horas: 2,
    slaP2Horas: 8,
    slaP3Horas: 24,
  } as ConfiguracaoLojaDTO,
  usuarios: [
    { id: 1, nome: DEMO_USER.nome, email: DEMO_USER.email, perfil: 'ADMIN', telefone: null, ativo: true, criadoEm: hoje, alteradoEm: null },
    { id: 2, nome: 'Rafael Mendes', email: 'rafael.mendes@allmotors.exemplo', perfil: 'CONSULTOR', telefone: null, ativo: true, criadoEm: ontem, alteradoEm: null },
    { id: 3, nome: 'Bruna Nogueira', email: 'bruna.nogueira@allmotors.exemplo', perfil: 'GERENTE', telefone: null, ativo: true, criadoEm: ontem, alteradoEm: null },
  ] as UsuarioDTO[],
  atividades: [
    {
      id: 1,
      usuarioId: 2,
      usuarioNome: 'Rafael Mendes',
      clienteId: 'cli-3',
      clienteNome: 'Fernanda Oliveira',
      tipoEvento: 'LEAD_CRIADO',
      entidadeOrigem: 'CLIENTE',
      entidadeId: 'cli-3',
      descricao: 'Lead criado.',
      metadataJson: { etapa: 'NOVO_LEAD' },
      visivelTimeline: true,
      criadoEm: ontem,
    },
    {
      id: 2,
      usuarioId: 2,
      usuarioNome: 'Rafael Mendes',
      clienteId: 'cli-1',
      clienteNome: 'Mariana Costa',
      tipoEvento: 'PROPOSTA_CRIADA',
      entidadeOrigem: 'PROPOSTA',
      entidadeId: 'prop-1',
      descricao: 'Proposta criada.',
      metadataJson: { status: 'EM_ANALISE' },
      visivelTimeline: true,
      criadoEm: hoje,
    },
    {
      id: 3,
      usuarioId: 3,
      usuarioNome: 'Bruna Nogueira',
      clienteId: 'cli-2',
      clienteNome: 'Lucas Almeida',
      tipoEvento: 'TEST_RIDE_AGENDADO',
      entidadeOrigem: 'TEST_RIDE',
      entidadeId: 'tr-1',
      descricao: 'Test Ride agendado.',
      metadataJson: { status: 'AGENDADO' },
      visivelTimeline: true,
      criadoEm: amanha,
    },
  ] as AtividadeVendedorDTO[],
  catalogo: [
    {
      id: 'vec-1',
      modelo: 'Aima K1 May',
      categoria: 'Scooter Elétrica',
      motor: '1200W Bosch',
      bateria: '60V 24Ah Lítio Removível',
      autonomiaKm: 75,
      velocidadeMaxKmh: 50,
      precoSugerido: 11990,
      estoqueDisponivel: 8,
      observacoes: 'Ideal para deslocamento urbano diário; não exige CNH em categorias ciclomotor.',
      ativo: true,
      criadoEm: ontem,
    },
    {
      id: 'vec-2',
      modelo: 'Aima Mine Plus',
      categoria: 'Scooter Compacta',
      motor: '800W',
      bateria: '48V 20Ah Grafeno',
      autonomiaKm: 60,
      velocidadeMaxKmh: 42,
      precoSugerido: 8990,
      estoqueDisponivel: 12,
      observacoes: 'Baixo custo de manutenção e recarga em tomada comum 110V/220V.',
      ativo: true,
      criadoEm: ontem,
    },
    {
      id: 'vec-3',
      modelo: 'Aima Tiger S5',
      categoria: 'Sport Urbana',
      motor: '3000W Hub',
      bateria: '72V 35Ah Lítio',
      autonomiaKm: 110,
      velocidadeMaxKmh: 80,
      precoSugerido: 18490,
      estoqueDisponivel: 4,
      observacoes: 'Freio a disco combinado CBS e painel digital TFT.',
      ativo: true,
      criadoEm: ontem,
    },
  ] as CatalogoVeiculoDTO[],

  clientes: [
    {
      id: 'cli-1',
      nome: 'Mariana Costa',
      telefone: '(81) 99812-3401',
      email: 'mariana.costa@email.com',
      cpfCnpj: '123.456.789-09',
      bancoPreferencia: 'Santander',
      dataNascimento: ontem.slice(0, 10),
      cidade: 'Recife',
      origemLead: 'Instagram Ads',
      etapaFunil: 'PROPOSTA',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      whatsappAutorizado: false,
      whatsappAutorizadoEm: null,
      whatsappOrigemAceite: null,
      baseLegal: null,
      marketingAutorizado: false,
      marketingAutorizadoEm: null,
      optOut: false,
      optOutEm: null,
      criadoEm: ontem,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-2',
      nome: 'Lucas Almeida',
      telefone: '(81) 99744-8820',
      email: 'lucas.almeida@email.com',
      cpfCnpj: '987.654.321-00',
      dataNascimento: ontem.slice(0, 10),
      bancoPreferencia: 'BV Financeira',
      cidade: 'Jaboatão dos Guararapes',
      origemLead: 'Loja Física',
      etapaFunil: 'TEST_RIDE',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      whatsappAutorizado: false,
      whatsappAutorizadoEm: null,
      whatsappOrigemAceite: null,
      baseLegal: null,
      marketingAutorizado: false,
      marketingAutorizadoEm: null,
      optOut: false,
      optOutEm: null,
      criadoEm: ontem,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-3',
      nome: 'Fernanda Oliveira',
      telefone: '(81) 99123-7745',
      email: 'fernanda.oli@email.com',
      cpfCnpj: '456.789.123-64',
      dataNascimento: ontem.slice(0, 10),
      cidade: 'Olinda',
      origemLead: 'WhatsApp',
      etapaFunil: 'NOVO_LEAD',
      vendedorId: 2,
      vendedorNome: 'Camila Rocha',
      whatsappAutorizado: false,
      whatsappAutorizadoEm: null,
      whatsappOrigemAceite: null,
      baseLegal: null,
      marketingAutorizado: false,
      marketingAutorizadoEm: null,
      optOut: false,
      optOutEm: null,
      criadoEm: hoje,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-4',
      nome: 'Rafael Nogueira',
      telefone: '(81) 98890-1122',
      cpfCnpj: '321.654.987-91',
      bancoPreferencia: 'Itaú',
      email: 'rafael.nogueira@email.com',
      dataNascimento: ontem.slice(0, 10),
      cidade: 'Recife',
      origemLead: 'Indicação',
      etapaFunil: 'FECHAMENTO',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      whatsappAutorizado: false,
      whatsappAutorizadoEm: null,
      whatsappOrigemAceite: null,
      baseLegal: null,
      marketingAutorizado: false,
      marketingAutorizadoEm: null,
      optOut: false,
      optOutEm: null,
      criadoEm: ontem,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-5',
      nome: 'Beatriz Vasconcelos',
      telefone: '(81) 99456-0098',
      email: 'beatriz.vasconcelos@email.com',
      cpfCnpj: '168.995.350-09',
      dataNascimento: ontem.slice(0, 10),
      cidade: 'Moreno',
      origemLead: 'Site Oficial',
      etapaFunil: 'QUALIFICACAO',
      vendedorId: 2,
      vendedorNome: 'Camila Rocha',
      whatsappAutorizado: false,
      whatsappAutorizadoEm: null,
      whatsappOrigemAceite: null,
      baseLegal: null,
      marketingAutorizado: false,
      marketingAutorizadoEm: null,
      optOut: false,
      optOutEm: null,
      criadoEm: hoje,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-6',
      nome: 'Carlos Eduardo Lima',
      telefone: '(81) 99601-3344',
      cpfCnpj: '529.982.247-25',
      email: 'carlos.lima@email.com',
      dataNascimento: ontem.slice(0, 10),
      cidade: 'Recife',
      origemLead: 'Google Search',
      etapaFunil: 'POS_VENDA',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      whatsappAutorizado: false,
      whatsappAutorizadoEm: null,
      whatsappOrigemAceite: null,
      baseLegal: null,
      marketingAutorizado: false,
      marketingAutorizadoEm: null,
      optOut: false,
      optOutEm: null,
      criadoEm: ontem,
      atualizadoEm: hoje,
    },
  ] as ClienteDTO[],

  testRides: [
    {
      id: 'tr-1',
      clienteId: 'cli-2',
      clienteNome: 'Lucas Almeida',
      veiculoId: 'vec-1',
      veiculoModelo: 'Aima K1 May',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      dataAgendada: amanha,
      status: 'AGENDADO',
      observacoes: 'Cliente quer testar autonomia em aclive.',
      criadoEm: hoje,
    },
    {
      id: 'tr-2',
      clienteId: 'cli-1',
      clienteNome: 'Mariana Costa',
      veiculoId: 'vec-3',
      veiculoModelo: 'Aima Tiger S5',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      dataAgendada: ontem,
      status: 'REALIZADO',
      observacoes: 'Aprovou o desempenho, pediu simulação em 24x.',
      criadoEm: ontem,
    },
  ] as TestRideDTO[],

  propostas: [
    {
      id: 'prop-1',
      clienteId: 'cli-1',
      clienteNome: 'Mariana Costa',
      clienteCpfCnpj: '123.456.789-00',
      clienteBancoPreferencia: 'Santander',
      veiculoId: 'vec-3',
      veiculoModelo: 'Aima Tiger S5',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      valorEntrada: 5000,
      parcelas: 24,
      valorParcela: 685.5,
      valorTotal: 21452,
      status: 'EM_ANALISE',
      criadoEm: hoje,
    },
    {
      id: 'prop-2',
      clienteId: 'cli-4',
      clienteNome: 'Rafael Nogueira',
      clienteCpfCnpj: '456.789.123-22',
      clienteBancoPreferencia: 'Itaú',
      veiculoId: 'vec-1',
      veiculoModelo: 'Aima K1 May',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      valorEntrada: 4000,
      parcelas: 12,
      valorParcela: 745.0,
      valorTotal: 12940,
      status: 'APROVADA',
      criadoEm: ontem,
    },
  ] as PropostaDTO[],

  pedidos: [
    {
      id: 'ped-1',
      numeroPedido: 1042,
      propostaId: 'prop-0',
      clienteId: 'cli-6',
      clienteNome: 'Carlos Eduardo Lima',
      veiculoId: 'vec-2',
      veiculoModelo: 'Aima Mine Plus',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      valorFinal: 8990,
      formaPagamento: 'PIX à Vista',
      statusEntrega: 'ENTREGUE',
      dataFaturamento: ontem,
      dataEntrega: hoje,
    },
  ] as PedidoDTO[],

  followups: [
    {
      id: 'fup-1',
      clienteId: 'cli-1',
      clienteNome: 'Mariana Costa',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      titulo: 'Confirmar aprovação de crédito no Santander',
      canal: 'WhatsApp',
      agendadoPara: hoje,
      concluido: false,
      criadoEm: ontem,
    },
    {
      id: 'fup-2',
      clienteId: 'cli-3',
      clienteNome: 'Fernanda Oliveira',
      vendedorId: 2,
      vendedorNome: 'Camila Rocha',
      titulo: 'Enviar catálogo digital da Aima Mine Plus',
      canal: 'WhatsApp',
      agendadoPara: amanha,
      concluido: false,
      criadoEm: hoje,
    },
  ] as FollowupDTO[],

  encerramentos: [
    {
      id: 'enc-1',
      clienteId: null,
      clienteNome: 'Jorge Sampaio',
      etapaFunil: 'QUALIFICACAO',
      motivo: 'Fora da área de cobertura',
      justificativa: 'Cliente reside no interior sem ponto de assistência autorizado.',
      vendedorId: 2,
      vendedorNome: 'Camila Rocha',
      criadoEm: ontem,
    },
  ] as EncerramentoLeadDTO[],
}

function parseJsonBody(body?: BodyInit | null): unknown {
  if (typeof body !== 'string' || !body.trim()) return undefined
  try {
    return JSON.parse(body)
  } catch {
    return undefined
  }
}

function calcularResumo(): DashboardResumoDTO {
  const etapas: EtapaFunil[] = [
    'NOVO_LEAD',
    'QUALIFICACAO',
    'TEST_RIDE',
    'PROPOSTA',
    'FECHAMENTO',
    'POS_VENDA',
  ]
  const funil = etapas.reduce((acc, etapa) => {
    acc[etapa] = state.clientes.filter((c) => c.etapaFunil === etapa).length
    return acc
  }, {} as Record<EtapaFunil, number>)

  return {
    totalLeads: state.clientes.length,
    testRidesAgendados: state.testRides.filter((t) => t.status === 'AGENDADO').length,
    propostasAbertas: state.propostas.filter((p) => p.status === 'EM_ANALISE' || p.status === 'APROVADA').length,
    vendasFechadas: state.pedidos.length,
    faturamentoTotal: state.pedidos.reduce((sum, p) => sum + p.valorFinal, 0),
    funil,
  }
}

function registrarAtividade(
  tipoEvento: TipoAtividade,
  entidadeOrigem: string,
  entidadeId: string,
  descricao: string,
  clienteId: string | null,
  metadataJson: Record<string, unknown> | null = null,
) {
  const cliente = clienteId ? state.clientes.find((item) => item.id === clienteId) : undefined
  state.atividades.unshift({
    id: Math.max(0, ...state.atividades.map((item) => item.id)) + 1,
    usuarioId: DEMO_USER.id,
    usuarioNome: DEMO_USER.nome,
    clienteId,
    clienteNome: cliente?.nome ?? null,
    tipoEvento,
    entidadeOrigem,
    entidadeId,
    descricao,
    metadataJson,
    visivelTimeline: true,
    criadoEm: new Date().toISOString(),
  })
}

function paginar<T>(conteudo: T[], url: URL) {
  const pagina = Math.max(0, Number(url.searchParams.get('page') ?? 0))
  const tamanho = Math.max(1, Number(url.searchParams.get('size') ?? 20))
  const inicio = pagina * tamanho
  return {
    conteudo: conteudo.slice(inicio, inicio + tamanho),
    pagina,
    tamanho,
    totalElementos: conteudo.length,
    totalPaginas: Math.ceil(conteudo.length / tamanho),
  }
}

function validarClientePayload(payload: NovoClientePayload, clienteId?: string) {
  if (!payload.nome.trim() || !payload.telefone.trim()) {
    throw new Error('Nome e telefone são obrigatórios.')
  }
  if (!payload.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    throw new Error('Informe um e-mail válido.')
  }
  if (!isValidCpf(payload.cpfCnpj)) {
    throw new Error('Informe um CPF válido.')
  }
  const bounds = getBirthDateBounds()
  if (!payload.dataNascimento || payload.dataNascimento >= bounds.max) {
    throw new Error('A data de nascimento deve estar no passado.')
  }
  if (payload.dataNascimento < bounds.min) {
    throw new Error('A idade deve ser de no máximo 120 anos.')
  }
  if (payload.baseLegal && !BASE_LEGAIS.includes(payload.baseLegal)) {
    throw new Error('Selecione uma base legal válida.')
  }
  if ((payload.whatsappAutorizado || payload.marketingAutorizado) && !payload.baseLegal) {
    throw new Error('Informe a base legal quando houver autorização de contato.')
  }
  const documento = payload.cpfCnpj.replace(/\D/g, '')
  if (state.clientes.some((cliente) =>
    cliente.id !== clienteId && cliente.cpfCnpj?.replace(/\D/g, '') === documento)) {
    throw new Error('Já existe um cliente cadastrado com este CPF.')
  }
}

function aplicarConsentimentosDemo(cliente: ClienteDTO, payload: NovoClientePayload) {
  const whatsappAnterior = cliente.whatsappAutorizado
  const marketingAnterior = cliente.marketingAutorizado
  const optOutAnterior = cliente.optOut
  const baseLegalAnterior = cliente.baseLegal
  const whatsappAutorizado = payload.whatsappAutorizado
  const optOut = payload.optOut ?? optOutAnterior
  const marketingAutorizado = optOut ? false : payload.marketingAutorizado
  const baseLegal = payload.baseLegal ?? baseLegalAnterior
  const agora = new Date().toISOString()

  cliente.whatsappAutorizado = whatsappAutorizado
  cliente.whatsappAutorizadoEm = whatsappAutorizado && !whatsappAnterior
    ? agora
    : cliente.whatsappAutorizadoEm
  cliente.whatsappOrigemAceite = whatsappAutorizado && !whatsappAnterior
    ? 'CADASTRO_MANUAL'
    : cliente.whatsappOrigemAceite
  cliente.marketingAutorizado = marketingAutorizado
  cliente.marketingAutorizadoEm = marketingAutorizado && !marketingAnterior
    ? agora
    : cliente.marketingAutorizadoEm
  cliente.optOut = optOut
  cliente.optOutEm = optOut && !optOutAnterior ? agora : cliente.optOutEm
  cliente.baseLegal = baseLegal

  return whatsappAnterior !== whatsappAutorizado
    || marketingAnterior !== marketingAutorizado
    || optOutAnterior !== optOut
    || baseLegalAnterior !== baseLegal
}

function registrarConsentimentoAlterado(cliente: ClienteDTO) {
  registrarAtividade(
    'CONSENTIMENTO_ALTERADO',
    'CLIENTE',
    cliente.id,
    'Consentimentos de contato atualizados.',
    cliente.id,
    {
      whatsappAutorizado: cliente.whatsappAutorizado,
      marketingAutorizado: cliente.marketingAutorizado,
      optOut: cliente.optOut,
    },
  )
}

export async function handleDemoRequest<T>(path: string, options?: RequestInit): Promise<T> {
  await new Promise((r) => setTimeout(r, 150))

  const method = (options?.method ?? 'GET').toUpperCase()
  const url = new URL(path, 'http://demo.local')
  const pathname = url.pathname.replace(/\/+$/, '') || '/'
  const body = parseJsonBody(options?.body)

  // Auth
  if (pathname === '/auth/login' && method === 'POST') {
    return DEMO_LOGIN_RESPONSE as T
  }
  if (pathname === '/auth/me' && method === 'GET') {
    return DEMO_USER as T
  }

  // Administração e regras operacionais
  if (pathname === '/permissoes' && method === 'GET') {
    return state.permissoes as T
  }
  if (pathname.startsWith('/permissoes/') && method === 'PUT') {
    const perfil = decodeURIComponent(pathname.split('/')[2])
    if (perfil === 'ADMIN' || perfil === 'PENDENTE') {
      throw new Error(`A matriz do perfil ${perfil} não pode ser alterada.`)
    }
    const atualizacao = body as { somenteProprios: boolean; permissoes: Record<string, number> }
    const perfilPermissoes = state.permissoes.find((item) => item.perfil === perfil)
    if (!perfilPermissoes) throw new Error('Perfil não encontrado.')
    perfilPermissoes.somenteProprios = atualizacao.somenteProprios
    perfilPermissoes.permissoes = atualizacao.permissoes as typeof perfilPermissoes.permissoes
    return perfilPermissoes as T
  }
  if (pathname === '/configuracao-loja' && method === 'GET') {
    return { ...state.configuracaoLoja } as T
  }
  if (pathname === '/configuracao-loja' && method === 'PUT') {
    state.configuracaoLoja = body as ConfiguracaoLojaDTO
    return { ...state.configuracaoLoja } as T
  }
  if (pathname === '/usuarios' && method === 'GET') {
    const page: UsuarioPageDTO | VendedorAtividadePageDTO = url.searchParams.get('incluirInativos') === 'true'
      ? paginar(state.usuarios.map(({ id, nome }) => ({ id, nome })), url)
      : paginar([...state.usuarios], url)
    return page as T
  }
  if (pathname === '/atividades' && method === 'GET') {
    const usuarioId = url.searchParams.get('usuarioId')
    const tipoEvento = url.searchParams.get('tipoEvento')
    const dataInicio = url.searchParams.get('dataInicio')
    const dataFim = url.searchParams.get('dataFim')
    const atividades = state.atividades
      .filter((item) => !usuarioId || item.usuarioId === Number(usuarioId))
      .filter((item) => !tipoEvento || item.tipoEvento === tipoEvento)
      .filter((item) => !dataInicio || item.criadoEm >= dataInicio)
      .filter((item) => !dataFim || item.criadoEm <= dataFim)
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm) || b.id - a.id)
    return paginar(atividades, url) as AtividadeVendedorPageDTO as T
  }
  if (pathname === '/usuarios' && method === 'POST') {
    const payload = body as { nome: string; email: string; perfil: UsuarioDTO['perfil']; telefone?: string; senha: string }
    const novo: UsuarioDTO = {
      id: Math.max(0, ...state.usuarios.map((user) => user.id)) + 1,
      nome: payload.nome,
      email: payload.email,
      perfil: payload.perfil,
      telefone: payload.telefone ?? null,
      ativo: true,
      criadoEm: new Date().toISOString(),
      alteradoEm: null,
    }
    state.usuarios.push(novo)
    return novo as T
  }
  if (pathname.startsWith('/usuarios/') && method === 'PUT') {
    const id = Number(pathname.split('/')[2])
    const usuario = state.usuarios.find((user) => user.id === id)
    if (!usuario) throw new Error('Usuário não encontrado.')
    Object.assign(usuario, body as AtualizarUsuarioPayload, { alteradoEm: new Date().toISOString() })
    return usuario as T
  }
  if (pathname.startsWith('/usuarios/') && pathname.endsWith('/status') && method === 'PATCH') {
    const id = Number(pathname.split('/')[2])
    const usuario = state.usuarios.find((user) => user.id === id)
    if (!usuario) throw new Error('Usuário não encontrado.')
    usuario.ativo = Boolean((body as { ativo: boolean }).ativo)
    usuario.alteradoEm = new Date().toISOString()
    return usuario as T
  }

  // Dashboard
  if (pathname === '/dashboard/resumo' && method === 'GET') {
    return calcularResumo() as T
  }

  // Clientes
  if (pathname === '/clientes' && method === 'GET') {
    return [...state.clientes] as T
  }
  if (pathname === '/clientes' && method === 'POST') {
    const payload = body as NovoClientePayload
    validarClientePayload(payload)
    const agora = new Date().toISOString()
    const whatsappAutorizado = payload.whatsappAutorizado
    const optOut = payload.optOut ?? false
    const marketingAutorizado = optOut ? false : payload.marketingAutorizado
    const novo: ClienteDTO = {
      id: `cli-${Date.now()}`,
      nome: payload.nome,
      telefone: payload.telefone,
      email: payload.email.trim().toLowerCase(),
      cpfCnpj: payload.cpfCnpj.replace(/\D/g, ''),
      bancoPreferencia: payload.bancoPreferencia ?? null,
      dataNascimento: payload.dataNascimento,
      cidade: payload.cidade ?? null,
      origemLead: payload.origemLead,
      etapaFunil: payload.etapaFunil ?? 'NOVO_LEAD',
      whatsappAutorizado,
      whatsappAutorizadoEm: whatsappAutorizado ? agora : null,
      whatsappOrigemAceite: whatsappAutorizado ? 'CADASTRO_MANUAL' : null,
      baseLegal: payload.baseLegal ?? null,
      marketingAutorizado,
      marketingAutorizadoEm: marketingAutorizado ? agora : null,
      optOut,
      optOutEm: optOut ? agora : null,
      vendedorId: DEMO_USER.id,
      vendedorNome: DEMO_USER.nome,
      criadoEm: agora,
      atualizadoEm: agora,
    }
    state.clientes.unshift(novo)
    registrarAtividade('LEAD_CRIADO', 'CLIENTE', novo.id, 'Lead criado.', novo.id, { etapa: novo.etapaFunil })
    if (whatsappAutorizado || marketingAutorizado || optOut || novo.baseLegal) {
      registrarConsentimentoAlterado(novo)
    }
    return novo as T
  }
  if (pathname.startsWith('/clientes/') && method === 'PUT') {
    const id = decodeURIComponent(pathname.split('/')[2])
    const cliente = state.clientes.find((item) => item.id === id)
    if (!cliente) throw new Error('Cliente não encontrado.')
    const payload = body as NovoClientePayload
    validarClientePayload(payload, id)
    cliente.nome = payload.nome
    cliente.telefone = payload.telefone
    cliente.email = payload.email.trim().toLowerCase()
    cliente.cpfCnpj = payload.cpfCnpj.replace(/\D/g, '')
    cliente.bancoPreferencia = payload.bancoPreferencia ?? null
    cliente.dataNascimento = payload.dataNascimento
    cliente.cidade = payload.cidade ?? null
    cliente.origemLead = payload.origemLead
    const consentimentoAlterado = aplicarConsentimentosDemo(cliente, payload)
    cliente.atualizadoEm = new Date().toISOString()
    registrarAtividade('LEAD_EDITADO', 'CLIENTE', id, 'Dados do lead atualizados.', id)
    if (consentimentoAlterado) registrarConsentimentoAlterado(cliente)
    return cliente as T
  }
  if (pathname === '/clientes/aniversariantes' && method === 'GET') {
    return state.clientes.filter((c) => Boolean(c.dataNascimento)) as T
  }
  if (pathname.startsWith('/clientes/') && pathname.endsWith('/etapa') && method === 'PATCH') {
    const id = decodeURIComponent(pathname.split('/')[2])
    const etapa = url.searchParams.get('etapa') as EtapaFunil | null
    const cliente = state.clientes.find((c) => c.id === id)
    if (cliente && etapa) {
      const etapaAnterior = cliente.etapaFunil
      cliente.etapaFunil = etapa
      cliente.atualizadoEm = new Date().toISOString()
      if (etapaAnterior !== etapa) {
        registrarAtividade('ETAPA_ALTERADA', 'CLIENTE', cliente.id, 'Etapa do lead alterada.', cliente.id, {
          de: etapaAnterior,
          para: etapa,
        })
      }
    }
    return cliente as T
  }
  if (pathname.startsWith('/clientes/') && method === 'DELETE') {
    const id = decodeURIComponent(pathname.split('/')[2])
    registrarAtividade('LEAD_EXCLUIDO', 'CLIENTE', id, 'Lead excluído.', id)
    state.atividades = state.atividades.map((atividade) => atividade.clienteId === id
      ? { ...atividade, clienteId: null, clienteNome: null }
      : atividade)
    state.clientes = state.clientes.filter((c) => c.id !== id)
    return undefined as T
  }

  // Catálogo
  if (pathname === '/catalogo' && method === 'GET') {
    return [...state.catalogo] as T
  }

  // Test Rides
  if (pathname === '/test-rides' && method === 'GET') {
    return [...state.testRides] as T
  }
  if (pathname === '/test-rides' && method === 'POST') {
    const payload = body as NovoTestRidePayload
    const cli = state.clientes.find((c) => c.id === payload.clienteId)
    const vec = state.catalogo.find((v) => v.id === payload.veiculoId)
    const novo: TestRideDTO = {
      id: `tr-${Date.now()}`,
      clienteId: payload.clienteId,
      clienteNome: cli?.nome ?? 'Cliente Demo',
      veiculoId: payload.veiculoId,
      veiculoModelo: vec?.modelo ?? 'Aima K1 May',
      vendedorId: DEMO_USER.id,
      vendedorNome: DEMO_USER.nome,
      dataAgendada: payload.dataAgendada,
      status: 'AGENDADO',
      observacoes: payload.observacoes ?? null,
      criadoEm: new Date().toISOString(),
    }
    state.testRides.unshift(novo)
    registrarAtividade('TEST_RIDE_AGENDADO', 'TEST_RIDE', novo.id, 'Test Ride agendado.', novo.clienteId, {
      status: novo.status,
    })
    return novo as T
  }

  // Propostas
  if (pathname === '/propostas' && method === 'GET') {
    return [...state.propostas] as T
  }
  if (pathname === '/propostas' && method === 'POST') {
    const payload = body as NovaPropostaPayload
    const cli = state.clientes.find((c) => c.id === payload.clienteId)
    const vec = state.catalogo.find((v) => v.id === payload.veiculoId)
    const saldo = Math.max(0, (vec?.precoSugerido ?? 12000) - payload.valorEntrada)
    const i = payload.taxaJurosMensal / 100
    const valorParcela =
      i > 0
        ? (saldo * i) / (1 - Math.pow(1 + i, -payload.parcelas))
        : saldo / Math.max(1, payload.parcelas)
    const valorTotal = payload.valorEntrada + valorParcela * payload.parcelas

    const nova: PropostaDTO = {
      id: `prop-${Date.now()}`,
      clienteId: payload.clienteId,
      clienteNome: cli?.nome ?? 'Cliente Demo',
      clienteCpfCnpj: cli?.cpfCnpj,
      clienteBancoPreferencia: cli?.bancoPreferencia,
      veiculoId: payload.veiculoId,
      veiculoModelo: vec?.modelo ?? 'Aima K1 May',
      vendedorId: DEMO_USER.id,
      vendedorNome: DEMO_USER.nome,
      valorEntrada: payload.valorEntrada,
      parcelas: payload.parcelas,
      valorParcela: Number(valorParcela.toFixed(2)),
      valorTotal: Number(valorTotal.toFixed(2)),
      status: 'EM_ANALISE',
      criadoEm: new Date().toISOString(),
    }
    state.propostas.unshift(nova)
    registrarAtividade('PROPOSTA_CRIADA', 'PROPOSTA', nova.id, 'Proposta criada.', nova.clienteId, {
      status: nova.status,
    })
    return nova as T
  }

  // Pedidos
  if (pathname === '/pedidos' && method === 'GET') {
    return [...state.pedidos] as T
  }
  if (pathname === '/pedidos/fechar' && method === 'POST') {
    const propostaId = url.searchParams.get('propostaId') ?? ''
    const formaPagamento = url.searchParams.get('formaPagamento') ?? 'PIX'
    const prop = state.propostas.find((p) => p.id === propostaId)
    if (prop) {
      prop.status = 'CONVERTIDA'
      const cli = state.clientes.find((c) => c.id === prop.clienteId)
      if (cli) {
        cli.etapaFunil = 'POS_VENDA'
        cli.atualizadoEm = new Date().toISOString()
      }
    }

    const novoPedido: PedidoDTO = {
      id: `ped-${Date.now()}`,
      numeroPedido: 1043 + state.pedidos.length,
      propostaId,
      clienteId: prop?.clienteId ?? 'cli-1',
      clienteNome: prop?.clienteNome ?? 'Cliente Demo',
      veiculoId: prop?.veiculoId ?? 'vec-1',
      veiculoModelo: prop?.veiculoModelo ?? 'Aima K1 May',
      vendedorId: DEMO_USER.id,
      vendedorNome: DEMO_USER.nome,
      valorFinal: prop?.valorTotal ?? 11990,
      formaPagamento,
      statusEntrega: 'AGUARDANDO_ENTREGA',
      dataFaturamento: new Date().toISOString(),
      dataEntrega: null,
    }
    state.pedidos.unshift(novoPedido)
    registrarAtividade('PEDIDO_CRIADO', 'PEDIDO', novoPedido.id, 'Pedido criado.', novoPedido.clienteId, {
      status: novoPedido.statusEntrega,
    })
    return novoPedido as T
  }

  // Follow-ups
  if (pathname === '/followups' && method === 'GET') {
    return [...state.followups] as T
  }
  if (pathname === '/followups' && method === 'POST') {
    const payload = body as NovoFollowupPayload
    const cli = state.clientes.find((c) => c.id === payload.clienteId)
    const novo: FollowupDTO = {
      id: `fup-${Date.now()}`,
      clienteId: payload.clienteId,
      clienteNome: cli?.nome ?? 'Cliente Demo',
      vendedorId: DEMO_USER.id,
      vendedorNome: DEMO_USER.nome,
      titulo: payload.titulo,
      canal: payload.canal,
      agendadoPara: payload.agendadoPara,
      concluido: false,
      criadoEm: new Date().toISOString(),
    }
    state.followups.unshift(novo)
    registrarAtividade('FOLLOWUP_CRIADO', 'FOLLOWUP', novo.id, 'Follow-up criado.', novo.clienteId, {
      canal: novo.canal,
    })
    return novo as T
  }
  if (pathname.startsWith('/followups/') && pathname.endsWith('/concluir') && method === 'PATCH') {
    const id = decodeURIComponent(pathname.split('/')[2])
    const fup = state.followups.find((f) => f.id === id)
    if (fup && !fup.concluido) {
      fup.concluido = true
      registrarAtividade('FOLLOWUP_CONCLUIDO', 'FOLLOWUP', fup.id, 'Follow-up concluído.', fup.clienteId, {
        concluido: true,
      })
    }
    return fup as T
  }

  // Encerramentos
  if (pathname === '/encerramentos' && method === 'GET') {
    return [...state.encerramentos] as T
  }
  if (pathname === '/encerramentos' && method === 'POST') {
    const payload = body as NovoEncerramentoPayload
    const novo: EncerramentoLeadDTO = {
      id: `enc-${Date.now()}`,
      clienteId: payload.clienteId ?? null,
      clienteNome: payload.clienteNome,
      etapaFunil: payload.etapaFunil ?? 'NOVO_LEAD',
      motivo: payload.motivo,
      justificativa: payload.justificativa,
      vendedorId: DEMO_USER.id,
      vendedorNome: DEMO_USER.nome,
      criadoEm: new Date().toISOString(),
    }
    state.encerramentos.unshift(novo)
    registrarAtividade(
      'ENCERRAMENTO_REGISTRADO',
      'ENCERRAMENTO_LEAD',
      novo.id,
      'Encerramento de lead registrado.',
      novo.clienteId,
      { etapa: novo.etapaFunil },
    )
    return novo as T
  }

  return [] as T
}