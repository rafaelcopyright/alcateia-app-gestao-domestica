import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'
import type { EntradaItem } from './compras-domain'
import type { ListaCompra, ItemCompra } from './compras-repository'

export async function criarLista(familia: string, id: string, nome: string) {
  exigirConexao()
  const { data, error } = await obterSupabase().rpc('criar_lista', { familia, lista: id, nome_informado: nome.trim() })
  if (error) throw error
  return data
}

export async function renomearLista(lista: ListaCompra, nome: string) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('renomear_lista', { familia: lista.alcateia_id, lista: lista.id, nome_informado: nome.trim(), versao_esperada: lista.version })
  if (error) throw error
}

export async function fixarLista(lista: ListaCompra) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('fixar_lista', { familia: lista.alcateia_id, lista: lista.id, versao_esperada: lista.version })
  if (error) throw error
}

export async function excluirLista(lista: ListaCompra) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('excluir_lista', { familia: lista.alcateia_id, lista: lista.id, versao_esperada: lista.version })
  if (error) throw error
}

function payloadItem(entrada: EntradaItem) {
  return { nome_informado: entrada.nome, categoria_informada: entrada.categoria, ...(entrada.quantidade === null ? {} : { quantidade_informada: entrada.quantidade }) }
}

export async function adicionarItem(lista: ListaCompra, id: string, entrada: EntradaItem) {
  exigirConexao()
  const { data, error } = await obterSupabase().rpc('adicionar_item', { familia: lista.alcateia_id, lista: lista.id, item: id, ...payloadItem(entrada) })
  if (error) throw error
  return data
}

export async function editarItem(item: ItemCompra, entrada: EntradaItem) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('editar_item', { familia: item.alcateia_id, lista: item.lista_id, item: item.id, versao_esperada: item.version, ...payloadItem(entrada) })
  if (error) throw error
}

export async function excluirItem(item: ItemCompra) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('excluir_item', { familia: item.alcateia_id, lista: item.lista_id, item: item.id, versao_esperada: item.version })
  if (error) throw error
}
