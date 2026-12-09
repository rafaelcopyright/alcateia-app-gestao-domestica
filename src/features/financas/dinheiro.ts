export const MAXIMO_CENTAVOS = 99_999_999_999
const CENTAVOS_POR_REAL = 100n

export function validarCentavos(valor: number): number {
  if (!Number.isSafeInteger(valor) || valor < 1 || valor > MAXIMO_CENTAVOS) throw new Error('valor_invalido')
  return valor
}
export function interpretarBRL(entrada: string): number {
  const valor = entrada.trim()
  if (!/^(?:\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(valor)) throw new Error('valor_invalido')
  const [inteiro = '', decimal = ''] = valor.replaceAll('.', '').split(',')
  const centavos = BigInt(inteiro) * CENTAVOS_POR_REAL + BigInt(decimal.padEnd(2, '0'))
  if (centavos < 1n || centavos > BigInt(MAXIMO_CENTAVOS)) throw new Error('valor_invalido')
  return Number(centavos)
}
export function formatarBRL(centavos: bigint): string {
  const absoluto = centavos < 0n ? -centavos : centavos
  const reais = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(absoluto / CENTAVOS_POR_REAL)
  return `${centavos < 0n ? '-' : ''}R$\u00a0${reais},${(absoluto % CENTAVOS_POR_REAL).toString().padStart(2, '0')}`
}
export function valorParaEdicao(centavos: number): string {
  validarCentavos(centavos)
  const valor = BigInt(centavos)
  return `${valor / CENTAVOS_POR_REAL},${(valor % CENTAVOS_POR_REAL).toString().padStart(2, '0')}`
}
