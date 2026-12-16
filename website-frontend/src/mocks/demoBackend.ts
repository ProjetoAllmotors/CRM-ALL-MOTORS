import type { AuthenticatedUser, LoginResponse } from '../services/api'
import type {
    CatalogoVeiculoDTO,
    ClienteDTO,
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
} from '../services/crmService'

export const DEMO_USER: AuthenticatedUser = {
  id: 1,
  nome: 'Arthur Mendes (Demo)',
  email: 'demo@aimamotors.com.br',
  perfil: 'ADMIN',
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
      cpfCnpj: '123.456.789-00',
      bancoPreferencia: 'Santander',
      dataNascimento: hoje.slice(0, 10),
      cidade: 'Recife',
      origemLead: 'Instagram Ads',
      etapaFunil: 'PROPOSTA',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      criadoEm: ontem,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-2',
      nome: 'Lucas Almeida',
      telefone: '(81) 99744-8820',
      email: 'lucas.almeida@email.com',
      cpfCnpj: '987.654.321-11',
      bancoPreferencia: 'BV Financeira',
      cidade: 'Jaboatão dos Guararapes',
      origemLead: 'Loja Física',
      etapaFunil: 'TEST_RIDE',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      criadoEm: ontem,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-3',
      nome: 'Fernanda Oliveira',
      telefone: '(81) 99123-7745',
      email: 'fernanda.oli@email.com',
      cidade: 'Olinda',
      origemLead: 'WhatsApp',
      etapaFunil: 'NOVO_LEAD',
      vendedorId: 2,
      vendedorNome: 'Camila Rocha',
      criadoEm: hoje,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-4',
      nome: 'Rafael Nogueira',
      telefone: '(81) 98890-1122',
      cpfCnpj: '456.789.123-22',
      bancoPreferencia: 'Itaú',
      cidade: 'Recife',
      origemLead: 'Indicação',
      etapaFunil: 'FECHAMENTO',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
      criadoEm: ontem,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-5',
      nome: 'Beatriz Vasconcelos',
      telefone: '(81) 99456-0098',
      cidade: 'Moreno',
      origemLead: 'Site Oficial',
      etapaFunil: 'QUALIFICACAO',
      vendedorId: 2,
      vendedorNome: 'Camila Rocha',
      criadoEm: hoje,
      atualizadoEm: hoje,
    },
    {
      id: 'cli-6',
      nome: 'Carlos Eduardo Lima',
      telefone: '(81) 99601-3344',
      cpfCnpj: '321.654.987-33',
      cidade: 'Recife',
      origemLead: 'Google Search',
      etapaFunil: 'POS_VENDA',
      vendedorId: 1,
      vendedorNome: 'Arthur Mendes',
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
    const novo: ClienteDTO = {
      id: `cli-${Date.now()}`,
      ...payload,
      etapaFunil: payload.etapaFunil ?? 'NOVO_LEAD',
      vendedorId: DEMO_USER.id,
      vendedorNome: DEMO_USER.nome,
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString(),
    }
    state.clientes.unshift(novo)
    return novo as T
  }
  if (pathname === '/clientes/aniversariantes' && method === 'GET') {
    return state.clientes.filter((c) => Boolean(c.dataNascimento)) as T
  }
  if (pathname.startsWith('/clientes/') && pathname.endsWith('/etapa') && method === 'PATCH') {
    const id = decodeURIComponent(pathname.split('/')[2])
    const etapa = url.searchParams.get('etapa') as EtapaFunil | null
    const cliente = state.clientes.find((c) => c.id === id)
    if (cliente && etapa) {
      cliente.etapaFunil = etapa
      cliente.atualizadoEm = new Date().toISOString()
    }
    return cliente as T
  }
  if (pathname.startsWith('/clientes/') && method === 'DELETE') {
    const id = decodeURIComponent(pathname.split('/')[2])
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
    return novo as T
  }
  if (pathname.startsWith('/followups/') && pathname.endsWith('/concluir') && method === 'PATCH') {
    const id = decodeURIComponent(pathname.split('/')[2])
    const fup = state.followups.find((f) => f.id === id)
    if (fup) fup.concluido = true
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
    return novo as T
  }

  return [] as T
}