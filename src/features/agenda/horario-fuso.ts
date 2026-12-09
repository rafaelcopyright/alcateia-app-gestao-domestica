import { dataCivil, horarioOpcional } from '../../shared/lib/datas'

const MILISSEGUNDOS_HORA = 3_600_000
function horarioCivil(formatador: Intl.DateTimeFormat, instante: number): string {
  const partes = formatador.formatToParts(new Date(instante))
  const obter = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((parte) => parte.type === tipo)?.value ?? ''
  return `${obter('year').padStart(4, '0')}-${obter('month')}-${obter('day')}T${obter('hour')}:${obter('minute')}:${obter('second')}`
}

export function instanteNoFuso(data: string, hora: string, fuso: string): Date {
  dataCivil(data)
  if (!horarioOpcional(hora)) throw new Error('horario_invalido')
  const desejado = `${data}T${hora}:00`
  const base = Date.parse(desejado + 'Z')
  const formatador = new Intl.DateTimeFormat('en-CA', { timeZone: fuso, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
  const deslocamentos = new Set<number>()
  // Amostra ambos os lados das transições; não pressupõe que o desvio seja um número inteiro de horas.
  for (let horas = -48; horas <= 48; horas += 12) {
    const amostra = base + horas * MILISSEGUNDOS_HORA
    deslocamentos.add(Date.parse(horarioCivil(formatador, amostra) + 'Z') - amostra)
  }
  const candidatos = [...deslocamentos].map((desvio) => base - desvio).filter((instante) => horarioCivil(formatador, instante) === desejado).sort((a, b) => a - b)
  const primeiro = candidatos[0]
  if (primeiro === undefined) throw new Error('horario_inexistente')
  return new Date(primeiro)
}
