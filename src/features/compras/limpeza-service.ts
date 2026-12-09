import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'
import type { Json } from '../../shared/lib/database.types'
import type { ListaCompra } from './compras-repository'

export interface ReferenciaItem { id: string; version: number }
export interface ResultadoLimpeza { alterados: ReferenciaItem[]; ignorados: number; pendentes: ReferenciaItem[]; erro: unknown | null }
const TAMANHO_LOTE = 1000

function interpretarResultado(valor: Json): { alterados: ReferenciaItem[]; ignorados: number } {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor) || !Array.isArray(valor.alterados) || typeof valor.ignorados !== 'number') throw new Error('resposta_invalida')
  const alterados = valor.alterados.map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item) || typeof item.id !== 'string' || typeof item.version !== 'number') throw new Error('resposta_invalida')
    return { id: item.id, version: item.version }
  })
  return { alterados, ignorados: valor.ignorados }
}

export async function limparComprados(lista: ListaCompra, itens: ReferenciaItem[], restaurar = false): Promise<ResultadoLimpeza> {
  const resultado: ResultadoLimpeza = { alterados: [], ignorados: 0, pendentes: [], erro: null }
  for (let inicio = 0; inicio < itens.length; inicio += TAMANHO_LOTE) {
    try {
      exigirConexao()
      const lote = itens.slice(inicio, inicio + TAMANHO_LOTE)
      const { data, error } = await obterSupabase().rpc(restaurar ? 'restaurar_comprados' : 'limpar_comprados', { familia: lista.alcateia_id, lista: lista.id, observados: lote.map((item) => ({ id: item.id, version: item.version })) })
      if (error) throw error
      const resposta = interpretarResultado(data)
      resultado.alterados.push(...resposta.alterados)
      resultado.ignorados += resposta.ignorados
    } catch (erro) {
      // Preserva o desfazer dos lotes confirmados quando a conexão cai entre lotes.
      return { ...resultado, pendentes: itens.slice(inicio), erro }
    }
  }
  return resultado
}
