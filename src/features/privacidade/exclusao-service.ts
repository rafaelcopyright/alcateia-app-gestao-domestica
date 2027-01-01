import { FunctionsHttpError } from '@supabase/supabase-js'
import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'

export interface PedidoExclusao {
  chave: string
  tipo: 'conta' | 'alcateia' | 'troca'
  convite?: string
  familia: string | null
  confirmacao: string
  senha: string
}
export async function encerrarContaExcluida(usuarioId: string): Promise<void> {
  const cliente = obterSupabase()
  const antes = await cliente.auth.getSession()
  if (antes.error || (antes.data.session && antes.data.session.user.id !== usuarioId)) throw new Error('nao_autenticado')
  const { error } = await cliente.auth.signOut({ scope: 'local' })
  if (!error) return
  const atual = await cliente.auth.getSession()
  // A conta já foi apagada no servidor; revogar a sessão remota pode falhar sem rede.
  if (atual.error || atual.data.session) throw error
}
export async function excluirDados(usuarioId: string, pedido: PedidoExclusao): Promise<void> {
  exigirConexao()
  const cliente = obterSupabase()
  const sessao = await cliente.auth.getSession()
  if (sessao.error || sessao.data.session?.user.id !== usuarioId) throw new Error('nao_autenticado')
  const resultado = await cliente.functions.invoke<unknown>('excluir-dados', { body: pedido })
  if (resultado.error instanceof FunctionsHttpError) {
    const falha: unknown = await resultado.error.context.json()
    if (falha && typeof falha === 'object' && 'erro' in falha && typeof falha.erro === 'string') throw new Error(falha.erro)
  }
  if (resultado.error) throw resultado.error
  const resposta = resultado.data
  if (!resposta || typeof resposta !== 'object' || !('status' in resposta) || resposta.status !== 'concluido') throw new Error('falha_exclusao')
}
