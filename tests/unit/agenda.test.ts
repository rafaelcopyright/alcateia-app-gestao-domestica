import { describe, expect, it } from 'vitest'
import { adicionarDias, dataCivil, diferencaDias, hojeNoFuso, horarioOpcional, mesAncorado } from '../../src/features/agenda/datas'
import { gerarOcorrencias } from '../../src/features/agenda/recorrencia'
import { agruparOcorrencias } from '../../src/features/agenda/agrupamento'
import type { VersaoAgenda } from '../../src/features/agenda/agenda-types'

const serie = { id: 'serie', encerradoEm: null }
function versao(alteracoes: Partial<VersaoAgenda> = {}): VersaoAgenda {
  return { id: 'v1', lembreteId: serie.id, inicio: '2024-01-01', fim: null, substituida: false, ancora: '2024-01-31', titulo: 'Conta', horario: null, responsavelId: null, fuso: 'America/Sao_Paulo', recorrencia: 'mensal', ...alteracoes }
}

describe('datas civis e horário', () => {
  it.each(['2024-02-29', '2000-02-29', '1900-01-01', '9999-12-31'])('aceita data válida %s', (valor) => expect(dataCivil(valor)).toBe(valor))
  it.each(['1900-02-29', '2100-02-29', '2023-02-29', '2024-04-31', '2024-13-01', '2024-01-00', '24-01-01', '1899-12-31', '2024-1-01', '2024-01-01T00:00:00Z'])('rejeita data inválida %s', (valor) => expect(() => dataCivil(valor)).toThrow('data_invalida'))
  it('atravessa ano e mês sem depender do fuso da máquina', () => {
    expect(adicionarDias('2023-12-31', 1)).toBe('2024-01-01')
    expect(adicionarDias('2024-03-01', -1)).toBe('2024-02-29')
    expect(diferencaDias('2024-02-28', '2024-03-01')).toBe(2)
  })
  it('preserva o dia original depois de fevereiro', () => {
    expect(mesAncorado('2024-01-31', 1)).toBe('2024-02-29')
    expect(mesAncorado('2024-01-31', 2)).toBe('2024-03-31')
    expect(mesAncorado('2023-01-30', 1)).toBe('2023-02-28')
    expect(mesAncorado('2023-01-30', 2)).toBe('2023-03-30')
  })
  it('distingue ausência de horário de meia-noite', () => {
    expect(horarioOpcional('')).toBeNull()
    expect(horarioOpcional('00:00')).toBe('00:00')
    expect(horarioOpcional('23:59')).toBe('23:59')
    expect(() => horarioOpcional('24:00')).toThrow('horario_invalido')
    expect(() => horarioOpcional('1:30')).toThrow('horario_invalido')
  })
})

describe('recorrência ancorada e histórico', () => {
  it('gera meses curtos e volta ao dia 31', () => {
    expect(gerarOcorrencias(serie, [versao()], { de: '2024-01-01', ate: '2024-05-31' }).map((item) => item.data)).toEqual(['2024-01-31', '2024-02-29', '2024-03-31', '2024-04-30', '2024-05-31'])
  })
  it.each([28, 29, 30, 31])('preserva âncora %i em ano não bissexto', (dia) => {
    const datas = gerarOcorrencias(serie, [versao({ inicio: '2023-01-01', ancora: `2023-01-${dia}` })], { de: '2023-02-01', ate: '2023-03-31' }).map((item) => item.data)
    expect(datas).toEqual(['2023-02-28', `2023-03-${dia}`])
  })
  it('concluir tarde não desloca as próximas semanas, inclusive durante DST', () => {
    const semanal = versao({ inicio: '2026-03-01', ancora: '2026-03-01', recorrencia: 'semanal', fuso: 'America/New_York' })
    const datas = gerarOcorrencias(serie, [semanal], { de: '2026-03-01', ate: '2026-03-22' }, new Set(['serie:2026-03-01'])).map((item) => item.data)
    expect(datas).toEqual(['2026-03-08', '2026-03-15', '2026-03-22'])
  })
  it('conserva atrasado anterior ao corte e usa nova vigência no futuro', () => {
    const anterior = versao({ fim: '2024-02-01', titulo: 'Título antigo' })
    const futura = versao({ id: 'v2', inicio: '2024-02-01', ancora: '2024-02-05', titulo: 'Título novo', fuso: 'Europe/Lisbon' })
    const ocorrencias = gerarOcorrencias(serie, [anterior, futura], { de: '2024-01-01', ate: '2024-03-31' })
    expect(ocorrencias.map(({ data, titulo, fuso }) => ({ data, titulo, fuso }))).toEqual([
      { data: '2024-01-31', titulo: 'Título antigo', fuso: 'America/Sao_Paulo' },
      { data: '2024-02-05', titulo: 'Título novo', fuso: 'Europe/Lisbon' },
      { data: '2024-03-05', titulo: 'Título novo', fuso: 'Europe/Lisbon' },
    ])
  })
  it('conclusão futura existente não reaparece com outro título/versão', () => {
    const futura = versao({ id: 'nova', titulo: 'Título novo' })
    const ocorrencias = gerarOcorrencias(serie, [futura], { de: '2024-01-01', ate: '2024-03-31' }, new Set(['serie:2024-02-29']))
    expect(ocorrencias.map((item) => item.data)).toEqual(['2024-01-31', '2024-03-31'])
  })
  it('encerramento mantém atrasados e inclui a data final', () => {
    expect(gerarOcorrencias({ ...serie, encerradoEm: '2024-02-29' }, [versao()], { de: '2024-01-01', ate: '2024-12-31' }).map((item) => item.data)).toEqual(['2024-01-31', '2024-02-29'])
  })
  it('ignora planejamento futuro substituído e rejeita sobreposição ativa', () => {
    const substituida = versao({ id: 'antiga', substituida: true })
    expect(gerarOcorrencias(serie, [substituida, versao()], { de: '2024-01-01', ate: '2024-01-31' })).toHaveLength(1)
    expect(() => gerarOcorrencias(serie, [versao(), versao({ id: 'sobreposta', inicio: '2024-02-01' })], { de: '2024-01-01', ate: '2024-03-31' })).toThrow('vigencia_sobreposta')
  })
  it('evento único aparece uma vez e apenas dentro da janela', () => {
    const unica = versao({ recorrencia: 'unico', horario: '00:00' })
    expect(gerarOcorrencias(serie, [unica], { de: '2024-01-31', ate: '2024-01-31' })).toHaveLength(1)
    expect(gerarOcorrencias(serie, [unica], { de: '2024-02-01', ate: '2024-03-01' })).toHaveLength(0)
  })
  it('janela e limite de vigência excluem datas fora do intervalo', () => {
    const semanal = versao({ inicio: '2024-01-01', fim: '2024-01-15', ancora: '2024-01-01', recorrencia: 'semanal' })
    expect(gerarOcorrencias(serie, [semanal], { de: '2024-01-02', ate: '2024-01-31' }).map((item) => item.data)).toEqual(['2024-01-08'])
    expect(() => gerarOcorrencias(serie, [semanal], { de: '2024-02-01', ate: '2024-01-01' })).toThrow('intervalo_invalido')
  })
})

describe('agrupamento no fuso da ocorrência', () => {
  const instante = new Date('2026-01-01T01:00:00Z')
  it('usa dias diferentes para São Paulo e UTC na virada do ano', () => {
    expect(hojeNoFuso('America/Sao_Paulo', instante)).toBe('2025-12-31')
    expect(hojeNoFuso('UTC', instante)).toBe('2026-01-01')
    const ocorrencia = gerarOcorrencias(serie, [versao({ recorrencia: 'unico', ancora: '2025-12-31' })], { de: '2025-12-31', ate: '2025-12-31' })[0]
    if (!ocorrencia) throw new Error('Fixture ausente.')
    const grupos = agruparOcorrencias([ocorrencia, { ...ocorrencia, chave: 'outra', fuso: 'UTC' }], instante)
    expect(grupos.hoje).toHaveLength(1)
    expect(grupos.atrasados).toHaveLength(1)
  })
  it('Hoje não duplica em Próximos 7 dias e dia 8 fica em Futuros', () => {
    const ocorrencia = gerarOcorrencias(serie, [versao({ recorrencia: 'unico', ancora: '2026-01-01', fuso: 'UTC' })], { de: '2026-01-01', ate: '2026-01-01' })[0]
    if (!ocorrencia) throw new Error('Fixture ausente.')
    const grupos = agruparOcorrencias([ocorrencia, { ...ocorrencia, data: '2026-01-08', chave: '7' }, { ...ocorrencia, data: '2026-01-09', chave: '8' }], instante)
    expect(grupos.hoje).toHaveLength(1)
    expect(grupos.proximos).toHaveLength(1)
    expect(grupos.futuros).toHaveLength(1)
  })
})
