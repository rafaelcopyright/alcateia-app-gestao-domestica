const MILISSEGUNDOS_DIA = 86_400_000
export const MENOR_DATA = '1900-01-01'
export const MAIOR_DATA = '9999-12-31'

export function dataCivil(valor: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || valor < MENOR_DATA || valor > MAIOR_DATA) throw new Error('data_invalida')
  const instante = new Date(`${valor}T00:00:00Z`)
  if (Number.isNaN(instante.getTime()) || instante.toISOString().slice(0, 10) !== valor) throw new Error('data_invalida')
  return valor
}

export function diferencaDias(inicio: string, fim: string): number {
  return (Date.parse(`${dataCivil(fim)}T00:00:00Z`) - Date.parse(`${dataCivil(inicio)}T00:00:00Z`)) / MILISSEGUNDOS_DIA
}

export function adicionarDias(data: string, dias: number): string {
  if (!Number.isInteger(dias)) throw new Error('intervalo_invalido')
  const resultado = new Date(Date.parse(`${dataCivil(data)}T00:00:00Z`) + dias * MILISSEGUNDOS_DIA)
  return dataCivil(resultado.toISOString().slice(0, 10))
}

export function diferencaMeses(inicio: string, fim: string): number {
  dataCivil(inicio); dataCivil(fim)
  return (Number(fim.slice(0, 4)) - Number(inicio.slice(0, 4))) * 12 + Number(fim.slice(5, 7)) - Number(inicio.slice(5, 7))
}

export function mesAncorado(ancora: string, meses: number): string {
  dataCivil(ancora)
  if (!Number.isInteger(meses) || meses < 0) throw new Error('intervalo_invalido')
  const indiceMes = Number(ancora.slice(0, 4)) * 12 + Number(ancora.slice(5, 7)) - 1 + meses
  const ano = Math.floor(indiceMes / 12)
  const mes = indiceMes % 12
  const ultimoDia = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate()
  const dia = Math.min(Number(ancora.slice(8, 10)), ultimoDia)
  return dataCivil(new Date(Date.UTC(ano, mes, dia)).toISOString().slice(0, 10))
}

export function hojeNoFuso(fuso: string, instante = new Date()): string {
  const partes = new Intl.DateTimeFormat('en-CA', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(instante)
  const obter = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((parte) => parte.type === tipo)?.value
  return dataCivil(`${obter('year')}-${obter('month')}-${obter('day')}`)
}

export function horarioOpcional(valor: string): string | null {
  if (!valor) return null
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(valor)) throw new Error('horario_invalido')
  return valor
}
