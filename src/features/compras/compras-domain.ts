export const CATEGORIAS_COMPRA = [
  { valor: 'hortifruti', rotulo: 'Hortifruti' }, { valor: 'acougue', rotulo: 'Açougue' },
  { valor: 'limpeza', rotulo: 'Limpeza' }, { valor: 'mercearia', rotulo: 'Mercearia' }, { valor: 'outros', rotulo: 'Outros' },
] as const
export type CategoriaCompra = typeof CATEGORIAS_COMPRA[number]['valor']
export interface EntradaItem { nome: string; quantidade: number | null; categoria: CategoriaCompra }

export function interpretarQuantidade(texto: string): number | null {
  const valor = texto.trim()
  if (!valor) return null
  if (!/^\d{1,4}([.,]\d{1,3})?$/.test(valor)) throw new Error('quantidade_invalida')
  const quantidade = Number(valor.replace(',', '.'))
  if (quantidade <= 0 || quantidade > 9999.999) throw new Error('quantidade_invalida')
  return quantidade
}

export function categoriaDeCompra(valor: string): CategoriaCompra {
  const categoria = CATEGORIAS_COMPRA.find((opcao) => opcao.valor === valor)
  if (!categoria) throw new Error('categoria_invalida')
  return categoria.valor
}

export function validarEntradaItem(nome: string, quantidade: string, categoria: string): EntradaItem {
  if (!nome.trim() || nome.trim().length > 120) throw new Error('nome_item_invalido')
  return { nome: nome.trim(), quantidade: interpretarQuantidade(quantidade), categoria: categoriaDeCompra(categoria) }
}

export function ordenarItens<T extends { id: string; created_at: string; comprado: boolean }>(itens: T[]): T[] {
  return [...itens].sort((primeiro, segundo) => Number(primeiro.comprado) - Number(segundo.comprado) || primeiro.created_at.localeCompare(segundo.created_at) || primeiro.id.localeCompare(segundo.id))
}

export function resumirCompra(itens: { comprado: boolean }[]) {
  const comprados = itens.filter((item) => item.comprado).length
  return { total: itens.length, comprados, percentual: itens.length ? Math.round(comprados / itens.length * 100) : 0 }
}
