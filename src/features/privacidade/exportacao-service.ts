import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'
import type { Json } from '../../shared/lib/database.types'

export interface ArquivoExportacao { conteudo: string; nome: string }
function contaDoDocumento(documento: Json, usuarioId: string) {
  if (!documento || typeof documento !== 'object' || Array.isArray(documento)) throw new Error('resposta_invalida')
  const conta = documento.conta
  if (!conta || typeof conta !== 'object' || Array.isArray(conta) || conta.usuario_id !== usuarioId) throw new Error('nao_autenticado')
  return { documento, conta }
}
export async function exportarDados(usuarioId: string, sinal: AbortSignal): Promise<ArquivoExportacao> {
  exigirConexao()
  const cliente = obterSupabase()
  const identidade = await cliente.auth.getUser()
  if (identidade.error) throw identidade.error
  if (identidade.data.user?.id !== usuarioId) throw new Error('nao_autenticado')
  sinal.throwIfAborted()
  const { data, error } = await cliente.rpc('exportar_dados').abortSignal(sinal)
  if (error) throw error
  const { documento, conta } = contaDoDocumento(data, usuarioId)
  const sessaoAtual = await cliente.auth.getSession()
  sinal.throwIfAborted()
  if (sessaoAtual.error || sessaoAtual.data.session?.user.id !== usuarioId) throw new Error('nao_autenticado')
  return {
    nome: `alcateia-dados-${new Date().toISOString().slice(0, 10)}.json`,
    conteudo: JSON.stringify({ ...documento, conta: { ...conta, email: identidade.data.user.email ?? null, criada_em: identidade.data.user.created_at } }, null, 2),
  }
}
export function baixarExportacao(arquivo: ArquivoExportacao) {
  const url = URL.createObjectURL(new Blob([arquivo.conteudo], { type: 'application/json;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = arquivo.nome
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
