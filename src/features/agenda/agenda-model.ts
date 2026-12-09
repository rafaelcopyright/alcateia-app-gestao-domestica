import { dataCivil, horarioOpcional, MAIOR_DATA, MENOR_DATA } from '../../shared/lib/datas'
import { gerarOcorrencias } from './recorrencia'
import type { DadosAgenda, Lembrete, VersaoLembrete, ConclusaoLembrete } from './agenda-repository'
import type { Recorrencia, VersaoAgenda, OcorrenciaAgenda } from './agenda-types'

export interface EntradaLembrete { titulo: string; data: string; hora: string; responsavel: string; recorrencia: string }
export function recorrenciaValida(valor: string): Recorrencia {
  if (valor === 'unico' || valor === 'semanal' || valor === 'mensal') return valor
  throw new Error('recorrencia_invalida')
}
export function validarLembrete(entrada: EntradaLembrete) {
  const titulo = entrada.titulo.trim()
  if (!titulo || titulo.length > 120) throw new Error('titulo_invalido')
  return { titulo, data: dataCivil(entrada.data), hora: horarioOpcional(entrada.hora), responsavel: entrada.responsavel || null, recorrencia: recorrenciaValida(entrada.recorrencia) }
}
export function adaptarVersao(versao: VersaoLembrete): VersaoAgenda {
  return { id: versao.id, lembreteId: versao.lembrete_id, inicio: versao.vigencia_inicio, fim: versao.vigencia_fim, substituida: Boolean(versao.substituida_em), ancora: versao.data_ancora, titulo: versao.titulo, horario: versao.hora?.slice(0, 5) ?? null, responsavelId: versao.responsavel_id, fuso: versao.fuso, recorrencia: recorrenciaValida(versao.recorrencia) }
}
export function versaoParaEdicao(lembrete: Lembrete, versoes: VersaoLembrete[], corte: string): VersaoLembrete | undefined {
  const ativas = versoes.filter((versao) => versao.lembrete_id === lembrete.id && !versao.substituida_em).sort((a, b) => a.vigencia_inicio.localeCompare(b.vigencia_inicio))
  return ativas.find((versao) => versao.vigencia_inicio <= corte && (!versao.vigencia_fim || corte < versao.vigencia_fim)) ?? ativas.find((versao) => versao.vigencia_inicio > corte) ?? ativas.at(-1)
}
export function ocorrenciasPendentes(dados: DadosAgenda, limite: string, inicio = MENOR_DATA): OcorrenciaAgenda[] {
  const concluidas = new Set(dados.conclusoes.filter((conclusao) => !conclusao.deleted_at).map((conclusao) => `${conclusao.lembrete_id}:${conclusao.data_ocorrencia}`))
  const versoes = dados.versoes.map(adaptarVersao)
  return dados.lembretes.filter((lembrete) => !lembrete.deleted_at).flatMap((lembrete) => {
    const proprias = versoes.filter((versao) => versao.lembreteId === lembrete.id)
    const serie = { id: lembrete.id, encerradoEm: lembrete.encerrado_em }
    const recorrentes = gerarOcorrencias(serie, proprias, { de: inicio, ate: limite }, concluidas)
    const unicasDistantes = gerarOcorrencias(serie, proprias.filter((versao) => versao.recorrencia === 'unico' && versao.ancora > limite), { de: limite, ate: MAIOR_DATA }, concluidas)
    return [...recorrentes, ...unicasDistantes]
  })
}
export function podeReabrir(conclusao: ConclusaoLembrete, dados: DadosAgenda): boolean {
  const lembrete = dados.lembretes.find((serie) => serie.id === conclusao.lembrete_id && !serie.deleted_at)
  if (!lembrete) return false
  return gerarOcorrencias({ id: lembrete.id, encerradoEm: lembrete.encerrado_em }, dados.versoes.map(adaptarVersao), { de: conclusao.data_ocorrencia, ate: conclusao.data_ocorrencia }).length > 0
}
export function tituloHistorico(conclusao: ConclusaoLembrete): string {
  const valor = conclusao.snapshot
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor) && typeof valor.titulo === 'string' ? valor.titulo : 'Lembrete concluído'
}
export function formatarData(data: string): string { return dataCivil(data).split('-').reverse().join('/') }
