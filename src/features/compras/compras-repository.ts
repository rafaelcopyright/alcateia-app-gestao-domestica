import { obterSupabase } from '../../shared/lib/supabase'
import type { Database } from '../../shared/lib/database.types'

export type ListaCompra = Database['public']['Tables']['listas_compras']['Row']
export type ItemCompra = Database['public']['Tables']['itens_compra']['Row']
const TAMANHO_PAGINA = 1000

export async function buscarListas(familia: string, sinal: AbortSignal): Promise<ListaCompra[]> {
  const registros: ListaCompra[] = []
  for (let inicio = 0; ; inicio += TAMANHO_PAGINA) {
    const { data, error } = await obterSupabase().from('listas_compras').select('*').eq('alcateia_id', familia).is('deleted_at', null).order('created_at').order('id').range(inicio, inicio + TAMANHO_PAGINA - 1).abortSignal(sinal)
    if (error) throw error
    registros.push(...data)
    if (data.length < TAMANHO_PAGINA) return registros
  }
}

export async function buscarItens(familia: string, lista: string, sinal: AbortSignal): Promise<ItemCompra[]> {
  const registros: ItemCompra[] = []
  for (let inicio = 0; ; inicio += TAMANHO_PAGINA) {
    const { data, error } = await obterSupabase().from('itens_compra').select('*').eq('alcateia_id', familia).eq('lista_id', lista).is('deleted_at', null).order('created_at').order('id').range(inicio, inicio + TAMANHO_PAGINA - 1).abortSignal(sinal)
    if (error) throw error
    registros.push(...data)
    if (data.length < TAMANHO_PAGINA) return registros
  }
}
