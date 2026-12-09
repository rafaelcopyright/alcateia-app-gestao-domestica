import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'
import type { ItemCompra } from './compras-repository'

export async function marcarItem(item: ItemCompra, comprado: boolean) {
  exigirConexao()
  const { data, error } = await obterSupabase().rpc('marcar_item', { familia: item.alcateia_id, lista: item.lista_id, item: item.id, comprado_informado: comprado, versao_esperada: item.version })
  if (error) throw error
  return data
}
