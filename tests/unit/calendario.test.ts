import { describe, expect, it } from 'vitest'
import ICAL from 'ical.js'
import { gerarCalendario } from '../../src/features/agenda/exportar-calendario'
import { instanteNoFuso } from '../../src/features/agenda/horario-fuso'
import type { OcorrenciaAgenda } from '../../src/features/agenda/agenda-types'

const ocorrencia: OcorrenciaAgenda = { chave: 'serie:2026-12-09', lembreteId: 'serie', versaoId: 'v1', data: '2026-12-09', titulo: 'Cuidar da casa', horario: null, responsavelId: null, fuso: 'America/Sao_Paulo', recorrencia: 'mensal' }
function importar(texto: string) {
  const calendario = new ICAL.Component(ICAL.parse(texto))
  expect(calendario.getAllSubcomponents('vevent')).toHaveLength(1)
  const componente = calendario.getFirstSubcomponent('vevent')
  if (!componente) throw new Error('VEVENT ausente.')
  return new ICAL.Event(componente)
}
describe('arquivo iCalendar', () => {
  it('é interpretado como dia inteiro sem impor fuso ou recorrência', () => {
    const evento = importar(gerarCalendario(ocorrencia))
    expect(evento.startDate.isDate).toBe(true)
    expect(evento.startDate.toString()).toBe('2026-12-09')
    expect(evento.endDate.toString()).toBe('2026-12-10')
    expect(evento.isRecurring()).toBe(false)
  })
  it('converte meia-noite e virada de ano para UTC', () => {
    const evento = importar(gerarCalendario({ ...ocorrencia, data: '2026-12-31', horario: '23:30' }))
    expect(evento.startDate.toString()).toBe('2027-01-01T02:30:00Z')
    expect(importar(gerarCalendario({ ...ocorrencia, horario: '00:00' })).startDate.toString()).toBe('2026-12-09T03:00:00Z')
  })
  it('preserva texto, quebra UTF-8 por octetos e impede injeção de propriedades', () => {
    const titulo = '🐺 Água; pão, café\\filtro\r\nBEGIN:VEVENT\n' + 'ação '.repeat(30)
    const texto = gerarCalendario({ ...ocorrencia, titulo })
    expect(importar(texto).summary).toBe(titulo.replaceAll('\r\n', '\n'))
    for (const linha of texto.split('\r\n')) expect(new TextEncoder().encode(linha).length).toBeLessThanOrEqual(75)
    expect(texto.replaceAll('\r\n', '')).not.toContain('\n')
  })
  it('mantém UID ao renomear e distingue dias da mesma série', () => {
    const primeiro = importar(gerarCalendario(ocorrencia)).uid
    expect(importar(gerarCalendario({ ...ocorrencia, titulo: 'Novo', versaoId: 'v2' })).uid).toBe(primeiro)
    expect(importar(gerarCalendario({ ...ocorrencia, data: '2027-01-09' })).uid).not.toBe(primeiro)
  })
})
describe('fusos e transições', () => {
  it.each([
    ['2026-12-09', '12:00', 'Asia/Kathmandu', '2026-12-09T06:15:00.000Z'],
    ['2026-07-01', '12:00', 'America/New_York', '2026-07-01T16:00:00.000Z'],
    ['2026-01-01', '12:00', 'America/New_York', '2026-01-01T17:00:00.000Z'],
    ['2026-11-01', '01:30', 'America/New_York', '2026-11-01T05:30:00.000Z'],
    ['2026-04-05', '01:45', 'Australia/Lord_Howe', '2026-04-04T14:45:00.000Z'],
  ])('converte %s %s %s', (data, hora, fuso, esperado) => {
    expect(instanteNoFuso(data, hora, fuso).toISOString()).toBe(esperado)
  })
  it('recusa hora inexistente e dia pulado sem deslocar silenciosamente', () => {
    expect(() => instanteNoFuso('2026-03-08', '02:30', 'America/New_York')).toThrow('horario_inexistente')
    expect(() => instanteNoFuso('2011-12-30', '12:00', 'Pacific/Apia')).toThrow('horario_inexistente')
  })
})
