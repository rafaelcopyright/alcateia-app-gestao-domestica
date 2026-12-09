export class FalhaExclusao extends Error {
  constructor(public codigo: string, public status = 400) { super(codigo) }
}
export interface PedidoExclusao {
  chave: string
  tipo: 'conta' | 'alcateia'
  familia: string | null
  confirmacao: string
  senha: string
}
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
export function lerPedido(valor: unknown): PedidoExclusao {
  if (!valor || typeof valor !== 'object' || !('chave' in valor) || !('tipo' in valor) || !('familia' in valor) || !('confirmacao' in valor) || !('senha' in valor)) throw new FalhaExclusao('entrada_invalida')
  const { chave, tipo, familia, confirmacao, senha } = valor
  if (typeof chave !== 'string' || !UUID.test(chave) || (tipo !== 'conta' && tipo !== 'alcateia') ||
    (tipo === 'conta' ? familia !== null : typeof familia !== 'string' || !UUID.test(familia)) ||
    typeof confirmacao !== 'string' || confirmacao.length > 80 || typeof senha !== 'string' || senha.length < 1 || senha.length > 1024) throw new FalhaExclusao('entrada_invalida')
  return { chave, tipo, familia: typeof familia === 'string' ? familia : null, confirmacao, senha }
}
export function traduzirFalha(erro: { message: string }): never {
  const permitidos = ['nao_autenticado', 'sem_permissao', 'ultimo_admin', 'confirmacao_invalida', 'chave_reutilizada', 'entrada_invalida']
  if (permitidos.includes(erro.message)) throw new FalhaExclusao(erro.message, erro.message === 'nao_autenticado' ? 401 : 400)
  throw new FalhaExclusao('falha_exclusao', 503)
}
