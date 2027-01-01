import { describe, expect, it } from 'vitest'
import { formatDateOnly, formatTimestampPtBr, isValidCpf } from './clientData'

describe('client data helpers', () => {
  it('formats date-only values without timezone conversion', () => {
    expect(formatDateOnly('2024-03-10')).toBe('10/03/2024')
  })

  it('formats consent timestamps as Brazilian local date and time', () => {
    expect(formatTimestampPtBr('2026-12-31T23:00:00Z')).toBe('31/12/2026 20:00')
  })

  it('validates CPF check digits', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true)
    expect(isValidCpf('123.456.789-00')).toBe(false)
  })
})
