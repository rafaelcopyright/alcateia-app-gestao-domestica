import { useState } from 'react'
import { Play, Square, ShoppingBasket } from 'lucide-react'
import type { ItemCompra, ListaCompra } from './compras-repository'
import { useItens } from './use-compras'
import { ordenarItens, resumirCompra } from './compras-domain'
import { AdicionarItem } from './AdicionarItem'
import { EditarItem } from './EditarItem'
import { EstadoPagina } from '../../shared/ui/EstadoPagina'
import { mensagemDeErro } from '../../shared/lib/erros'
import { ItemLinha } from './ItemLinha'
import { LimpezaCompras } from './LimpezaCompras'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'

export function ItensLista({ usuario, lista, contexto, modo, alternarModo }: { usuario: string; lista: ListaCompra; contexto: ContextoAlcateia; modo: boolean; alternarModo: () => void }) {
  const consulta = useItens(usuario, lista.alcateia_id, lista.id)
  const [editando, definirEditando] = useState<ItemCompra | null>(null)
  const itens = ordenarItens(consulta.data ?? [])
  const resumo = resumirCompra(itens)
  const primeiroComprado = itens.find((item) => item.comprado)?.id
  return <section className={`section-panel purchase-panel ${modo ? 'shopping-mode' : ''}`} aria-label={`Itens de ${lista.nome}`}>
    <div className="shopping-mode-control"><button className={`button ${modo ? 'secondary' : 'primary'}`} aria-pressed={modo} onClick={alternarModo}>{modo ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{modo ? 'Encerrar Modo Compras' : 'Iniciar Modo Compras'}</button></div>
    <div hidden={modo}><AdicionarItem usuario={usuario} lista={lista} /></div>
    {consulta.isError && consulta.data && <p role="alert" className="error-message">Não foi possível atualizar os itens. <button className="text-button" onClick={() => { void consulta.refetch() }}>Tentar novamente</button></p>}
    {consulta.isPending ? <EstadoPagina titulo="Carregando a lista…" /> : consulta.isError && !consulta.data ? <EstadoPagina titulo="Não foi possível atualizar a lista" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} /> : <>
      <div className="section-heading"><h2>{lista.nome}</h2><span className="muted">{resumo.comprados} de {resumo.total} no carrinho</span></div>
      {resumo.total > 0 && <progress className="shopping-progress" aria-label="Progresso da compra" value={resumo.comprados} max={resumo.total} />}
      {resumo.total > 0 && resumo.comprados === resumo.total && <p role="status" className="purchase-complete">Tudo no carrinho. Boa volta para casa!</p>}
      {resumo.total === 0 ? <div className="empty-list"><ShoppingBasket size={32} aria-hidden="true" /><h3>Uma lista pronta para começar</h3><p className="muted">{modo ? 'Encerre o Modo Compras para adicionar itens.' : 'Adicione o que está faltando. Quem está na sua Alcateia acompanha por aqui.'}</p></div> : <ul className="shopping-list">{itens.map((item) => <ItemLinha key={item.id} item={item} usuario={usuario} membro={contexto.vinculo.id} membros={contexto.membros} editar={() => definirEditando(item)} iniciaCarrinho={primeiroComprado === item.id} />)}</ul>}
      <LimpezaCompras usuario={usuario} lista={lista} itens={itens} />
    </>}
    {editando && <EditarItem usuario={usuario} item={editando} fechar={() => definirEditando(null)} />}
  </section>
}
