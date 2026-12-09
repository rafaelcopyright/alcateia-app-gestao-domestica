import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'
import { validarLembrete, type EntradaLembrete } from './agenda-model'
import type { ConclusaoLembrete, Lembrete } from './agenda-repository'

function payload(entrada: EntradaLembrete) {
  const validada = validarLembrete(entrada)
  return { titulo_informado: validada.titulo, data_ancora_informada: validada.data, recorrencia_informada: validada.recorrencia, ...(validada.hora === null ? {} : { hora_informada: validada.hora }), ...(validada.responsavel === null ? {} : { responsavel_informado: validada.responsavel }) }
}
export async function criarLembrete(familia: string, id: string, entrada: EntradaLembrete) {
  exigirConexao()
  const { data, error } = await obterSupabase().rpc('criar_lembrete', { familia, lembrete: id, ...payload(entrada) })
  if (error) throw error
  return data
}
export async function editarLembrete(lembrete: Lembrete, entrada: EntradaLembrete, corte: string) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('editar_lembrete', { familia: lembrete.alcateia_id, lembrete: lembrete.id, versao_esperada: lembrete.version, data_corte: corte, ...payload(entrada) })
  if (error) throw error
}
export async function concluirOcorrencia(lembrete: Lembrete, data: string) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('concluir_ocorrencia', { familia: lembrete.alcateia_id, lembrete: lembrete.id, versao_serie: lembrete.version, data_informada: data })
  if (error) throw error
}
export async function reabrirOcorrencia(conclusao: ConclusaoLembrete) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('reabrir_ocorrencia', { familia: conclusao.alcateia_id, lembrete: conclusao.lembrete_id, data_informada: conclusao.data_ocorrencia, versao_conclusao: conclusao.version })
  if (error) throw error
}
export async function encerrarLembrete(lembrete: Lembrete, data: string) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('encerrar_lembrete', { familia: lembrete.alcateia_id, lembrete: lembrete.id, versao_esperada: lembrete.version, data_final: data })
  if (error) throw error
}
export async function excluirLembrete(lembrete: Lembrete) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('excluir_lembrete', { familia: lembrete.alcateia_id, lembrete: lembrete.id, versao_esperada: lembrete.version })
  if (error) throw error
}
