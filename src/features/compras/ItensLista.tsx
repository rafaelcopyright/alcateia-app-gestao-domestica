import { useState } from 'react'
import { Pencil, ShoppingBasket } from 'lucide-react'
import type { ItemCompra, ListaCompra } from './compras-repository'
import { useItens } from './use-compras'
import { CATEGORIAS_COMPRA } from './compras-domain'
import { AdicionarItem } from './AdicionarItem'
import { EditarItem } from './EditarItem'
import { EstadoPagina } from '../../shared/ui/EstadoPagina'
import { mensagemDeErro } from '../../shared/lib/erros'

export function ItensLista({ usuario, lista }: { usuario: string; lista: ListaCompra }) {
  const consulta = useItens(usuario, lista.alcateia_id, lista.id)
  const [editando, definirEditando] = useState<ItemCompra | null>(null)
  return <section className="section-panel purchase-panel" aria-label={`Itens de ${lista.nome}`}><AdicionarItem usuario={usuario} lista={lista} />
    {consulta.isPending ? <EstadoPagina titulo="Carregando a lista…" /> : consulta.isError ? <EstadoPagina titulo="Não foi possível atualizar a lista" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} /> : <>
      <div className="section-heading"><h2>{lista.nome}</h2><span className="muted">{consulta.data.length} {consulta.data.length === 1 ? 'item' : 'itens'}</span></div>
      {consulta.data.length === 0 ? <div className="empty-list"><ShoppingBasket size={32} aria-hidden="true" /><h3>Uma lista pronta para começar</h3><p className="muted">Adicione o que está faltando. Quem está na sua Alcateia acompanha por aqui.</p></div> : <ul className="shopping-list">{consulta.data.map((item) => <li key={item.id}><div className="shopping-item-copy"><strong>{item.nome}</strong><small>{item.quantidade !== null && <span>{item.quantidade.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} · </span>}{CATEGORIAS_COMPRA.find((categoria) => categoria.valor === item.categoria)?.rotulo}</small></div><button className="icon-button" aria-label={`Editar ${item.nome}`} onClick={() => definirEditando(item)}><Pencil size={18} aria-hidden="true" /></button></li>)}</ul>}
    </>}
    {editando && <EditarItem usuario={usuario} item={editando} fechar={() => definirEditando(null)} />}
  </section>
}
