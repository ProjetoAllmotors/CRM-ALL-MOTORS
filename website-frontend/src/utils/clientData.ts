export const BASE_LEGAIS = [
  'Execução de pré-contrato (atendimento solicitado)',
  'Consentimento',
  'Legítimo interesse',
  'Execução de contrato',
] as const

export type BaseLegal = typeof BASE_LEGAIS[number]

export function getBirthDateBounds() {
  const today = new Date()
  const oldestBirthDate = new Date(today)
  oldestBirthDate.setFullYear(today.getFullYear() - 120)

  const format = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  return { min: format(oldestBirthDate), max: format(today) }
}

export function formatDateOnly(value?: string | null) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value?.slice(0, 10) ?? '')
  return match ? `${match[3]}/${match[2]}/${match[1]}` : '—'
}

export function formatTimestampPtBr(value?: string | null) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'America/Sao_Paulo',
  }).formatToParts(date)
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? ''
  return `${part('day')}/${part('month')}/${part('year')} ${part('hour')}:${part('minute')}`
}

export function isValidCpf(value: string) {
  const cpf = value.replace(/\D/g, '')
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false

  const calculateDigit = (length: number, initialWeight: number) => {
    let sum = 0
    for (let index = 0; index < length; index++) {
      sum += Number(cpf[index]) * (initialWeight - index)
    }
    const remainder = sum % 11
    return remainder < 2 ? 0 : 11 - remainder
  }

  return Number(cpf[9]) === calculateDigit(9, 10)
    && Number(cpf[10]) === calculateDigit(10, 11)
}
