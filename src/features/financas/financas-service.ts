import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'
import { validarMes, validarTransacao } from './financas-domain'
import { interpretarBRL } from './dinheiro'
import type { Transacao } from './financas-repository'
import type { StatusTransacao } from './financas-types'

export interface FormularioFinanceiro { tipo: string; valor: string; descricao: string; categoria: string; data: string; status: string }
function payload(entrada: FormularioFinanceiro) {
  const validada = validarTransacao(entrada)
  return { tipo_informado: validada.tipo, valor_informado: validada.valorCentavos, descricao_informada: validada.descricao, categoria_informada: validada.categoria, data_informada: validada.data, status_informado: validada.status }
}
export async function salvarTransacao(familia: string, id: string, entrada: FormularioFinanceiro, base?: Transacao) {
  exigirConexao()
  const parametros = { familia, transacao: id, ...payload(entrada) }
  const resposta = base
    ? await obterSupabase().rpc('editar_transacao', { ...parametros, versao_esperada: base.version })
    : await obterSupabase().rpc('criar_transacao', parametros)
  if (resposta.error) throw resposta.error
}
export async function marcarTransacao(transacao: Transacao, status: StatusTransacao) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('marcar_transacao', { familia: transacao.alcateiaId, transacao: transacao.id, versao_esperada: transacao.version, status_informado: status })
  if (error) throw error
}
export async function excluirTransacao(transacao: Transacao) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('excluir_transacao', { familia: transacao.alcateiaId, transacao: transacao.id, versao_esperada: transacao.version })
  if (error) throw error
}
export async function definirOrcamento(familia: string, mes: string, versao: number, valor: string | null) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('definir_orcamento', { familia, mes_informado: validarMes(mes) + '-01', versao_esperada: versao, ...(valor === null ? {} : { limite_informado: interpretarBRL(valor) }) })
  if (error) throw error
}
