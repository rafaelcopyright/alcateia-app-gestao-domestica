import type { OcorrenciaAgenda } from './agenda-types'
import { dataCivil } from '../../shared/lib/datas'
import { instanteNoFuso } from './horario-fuso'

const LIMITE_OCTETOS_LINHA = 75
function escaparTexto(valor: string): string {
  return valor.replaceAll('\\', '\\\\').replace(/\r\n|\r|\n/g, '\\n').replaceAll(';', '\\;').replaceAll(',', '\\,')
}
function dobrarLinha(linha: string): string {
  const codificador = new TextEncoder()
  const linhas: string[] = []
  let atual = ''
  let tamanho = 0
  for (const caractere of linha) {
    const octetos = codificador.encode(caractere).length
    if (tamanho + octetos > LIMITE_OCTETOS_LINHA) { linhas.push(atual); atual = ' '; tamanho = 1 }
    atual += caractere
    tamanho += octetos
  }
  linhas.push(atual)
  return linhas.join('\r\n')
}
function dataUtc(instante: Date): string {
  const iso = instante.toISOString()
  if (!/^\d{4}-/.test(iso)) throw new Error('data_exportacao_invalida')
  return iso.replaceAll('-', '').replaceAll(':', '').replace(/\.\d{3}Z$/, 'Z')
}
export function gerarCalendario(ocorrencia: OcorrenciaAgenda, instante = new Date()): string {
  dataCivil(ocorrencia.data)
  if (!/^[a-zA-Z0-9-]+$/.test(ocorrencia.lembreteId)) throw new Error('lembrete_invalido')
  const inicio = ocorrencia.horario === null
    ? `DTSTART;VALUE=DATE:${ocorrencia.data.replaceAll('-', '')}`
    : `DTSTART:${dataUtc(instanteNoFuso(ocorrencia.data, ocorrencia.horario, ocorrencia.fuso))}`
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Alcateia//Agenda domestica//PT-BR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${ocorrencia.lembreteId}-${ocorrencia.data}@alcateia`, `DTSTAMP:${dataUtc(instante)}`, inicio,
    `SUMMARY:${escaparTexto(ocorrencia.titulo)}`, 'CLASS:PRIVATE', 'TRANSP:TRANSPARENT',
    `DESCRIPTION:${escaparTexto(`Cópia desta ocorrência do Alcateia. Fuso original: ${ocorrencia.fuso}. Alterações futuras não sincronizam automaticamente.`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].map(dobrarLinha).join('\r\n') + '\r\n'
}
export function baixarCalendario(ocorrencia: OcorrenciaAgenda): void {
  const arquivo = new Blob([gerarCalendario(ocorrencia)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(arquivo)
  const link = document.createElement('a')
  link.href = url
  link.download = `alcateia-${ocorrencia.data}.ics`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
