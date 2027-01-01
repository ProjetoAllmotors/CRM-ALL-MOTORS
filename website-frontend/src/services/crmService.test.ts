// Runtime validation coverage for: CRM API request behavior.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crmService } from './crmService'

const apiUrl = 'http://localhost:8080/api/v1'

function mockFetch(responseBody: unknown = {}) {
  const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => new Response(JSON.stringify(responseBody), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('crmService', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => key === 'allmotors_token' ? 'jwt-test-token' : null,
      },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('creates a client using the API payload and bearer token', async () => {
    const fetchMock = mockFetch()
    const payload = {
      nome: 'Ana Costa',
      telefone: '81999990000',
      email: 'ana.costa@example.com',
      cpfCnpj: '52998224725',
      dataNascimento: '1990-01-01',
      whatsappAutorizado: false,
      marketingAutorizado: false,
      cidade: 'Recife, PE',
      origemLead: 'SITE',
    }

    await crmService.criarCliente(payload)

    const call = fetchMock.mock.calls[0]
    expect(call?.[0]).toBe(`${apiUrl}/clientes`)
    expect(call?.[1]?.method).toBe('POST')
    expect(call?.[1]?.body).toBe(JSON.stringify(payload))
    expect(new Headers(call?.[1]?.headers).get('Authorization')).toBe('Bearer jwt-test-token')
  })

  it('updates a client using the date-only birth date payload', async () => {
    const fetchMock = mockFetch()
    const payload = {
      nome: 'Ana Costa',
      telefone: '81999990000',
      email: 'ana.costa@example.com',
      cpfCnpj: '52998224725',
      dataNascimento: '1990-01-01',
      whatsappAutorizado: true,
      marketingAutorizado: true,
      optOut: false,
      baseLegal: 'Consentimento' as const,
      origemLead: 'SITE',
    }

    await crmService.atualizarCliente('cliente/1', payload)

    const call = fetchMock.mock.calls[0]
    expect(call?.[0]).toBe(`${apiUrl}/clientes/cliente%2F1`)
    expect(call?.[1]?.method).toBe('PUT')
    expect(call?.[1]?.body).toBe(JSON.stringify(payload))
  })

  it('patches a client funnel stage without sending a request body', async () => {
    const fetchMock = mockFetch()

    await crmService.moverEtapaFunil('cliente/1', 'PROPOSTA')

    const call = fetchMock.mock.calls[0]
    expect(call?.[0]).toBe(`${apiUrl}/clientes/cliente%2F1/etapa?etapa=PROPOSTA`)
    expect(call?.[1]?.method).toBe('PATCH')
    expect(call?.[1]?.body).toBeUndefined()
  })

  it('creates a test ride with the local date-time contract', async () => {
    const fetchMock = mockFetch()
    const payload = {
      clienteId: 'cliente-id',
      veiculoId: 'veiculo-id',
      dataAgendada: '2026-12-10T14:30:00',
    }

    await crmService.agendarTestRide(payload)

    const call = fetchMock.mock.calls[0]
    expect(call?.[0]).toBe(`${apiUrl}/test-rides`)
    expect(call?.[1]?.method).toBe('POST')
    expect(call?.[1]?.body).toBe(JSON.stringify(payload))
  })

  it('creates proposals without accepting a seller id from the client', async () => {
    const fetchMock = mockFetch()
    const payload = {
      clienteId: 'cliente-id',
      veiculoId: 'veiculo-id',
      valorEntrada: 2000,
      parcelas: 12,
      taxaJurosMensal: 0,
    }

    await crmService.gerarProposta(payload)

    const call = fetchMock.mock.calls[0]
    expect(call?.[0]).toBe(`${apiUrl}/propostas`)
    expect(call?.[1]?.method).toBe('POST')
    expect(call?.[1]?.body).toBe(JSON.stringify(payload))
  })
})
