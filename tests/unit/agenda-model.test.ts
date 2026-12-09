import { describe, expect, it } from 'vitest'
import { ocorrenciasPendentes, podeReabrir, tituloHistorico, validarLembrete } from '../../src/features/agenda/agenda-model'
import type { DadosAgenda, Lembrete, VersaoLembrete, ConclusaoLembrete } from '../../src/features/agenda/agenda-repository'

const serie: Lembrete = { id: 'serie', alcateia_id: 'casa', criado_por: null, criacao_hash: 'hash', encerrado_em: null, deleted_at: null, created_at: '', updated_at: '', version: 1 }
const versao: VersaoLembrete = { id: 'versao', alcateia_id: 'casa', lembrete_id: 'serie', titulo: 'Antigo', data_ancora: '2020-01-31', hora: null, responsavel_id: null, fuso: 'America/Sao_Paulo', recorrencia: 'mensal', vigencia_inicio: '2020-01-31', vigencia_fim: null, substituida_em: null, created_at: '', updated_at: '', version: 1 }
const conclusao: ConclusaoLembrete = { id: 'conclusao', alcateia_id: 'casa', lembrete_id: 'serie', data_ocorrencia: '2020-02-29', snapshot: { titulo: 'Título congelado' }, concluido_por: null, concluido_em: '', deleted_at: null, created_at: '', updated_at: '', version: 1 }
function dados(): DadosAgenda { return { lembretes: [serie], versoes: [versao], conclusoes: [] } }
describe('projeção da agenda', () => {
  it('inclui atraso antigo e exclui conclusão sem deslocar a âncora', () => {
    const entrada = dados(); entrada.conclusoes = [conclusao]
    const ocorrencias = ocorrenciasPendentes(entrada, '2020-03-31')
    expect(ocorrencias.map((item) => item.data)).toEqual(['2020-01-31', '2020-03-31'])
  })
  it('inclui evento único além do horizonte e omite série excluída', () => {
    const entrada = dados(); entrada.versoes = [{ ...versao, recorrencia: 'unico', data_ancora: '2040-01-31' }]
    expect(ocorrenciasPendentes(entrada, '2027-01-01').map((item) => item.data)).toEqual(['2040-01-31'])
    entrada.lembretes = [{ ...serie, deleted_at: '2026-01-01' }]
    expect(ocorrenciasPendentes(entrada, '2027-01-01')).toEqual([])
  })
  it('mantém snapshot e só permite desfazer ocorrência ainda existente', () => {
    const entrada = dados()
    expect(podeReabrir(conclusao, entrada)).toBe(true)
    entrada.versoes = [{ ...versao, recorrencia: 'unico' }]
    expect(podeReabrir(conclusao, entrada)).toBe(false)
    expect(tituloHistorico(conclusao)).toBe('Título congelado')
  })
  it('valida título, data, meia-noite e recorrência', () => {
    const entrada = { titulo: '  Água  ', data: '2026-12-09', hora: '00:00', responsavel: '', recorrencia: 'unico' }
    expect(validarLembrete(entrada)).toMatchObject({ titulo: 'Água', hora: '00:00', responsavel: null })
    expect(() => validarLembrete({ ...entrada, titulo: '  ' })).toThrow('titulo_invalido')
    expect(() => validarLembrete({ ...entrada, recorrencia: 'diaria' })).toThrow('recorrencia_invalida')
  })
})
