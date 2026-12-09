import { useLayoutEffect, useRef } from 'react'
import { Check, Pencil } from 'lucide-react'
import type { ItemCompra } from './compras-repository'
import type { Membro } from '../alcateia/alcateia-repository'
import { CATEGORIAS_COMPRA } from './compras-domain'
import { useMarcarItem } from './use-marcar-item'
import { mensagemDeErro } from '../../shared/lib/erros'

export function ItemLinha({ item, usuario, membro, membros, editar, iniciaCarrinho }: { item: ItemCompra; usuario: string; membro: string; membros: Membro[]; editar: () => void; iniciaCarrinho: boolean }) {
  const acao = useMarcarItem(usuario, membro, item)
  const botao = useRef<HTMLButtonElement>(null)
  const manterFoco = useRef(false)
  useLayoutEffect(() => {
    if (acao.erro) { manterFoco.current = false; return }
    if (manterFoco.current) { botao.current?.focus({ preventScroll: true }); manterFoco.current = false }
  }, [item.comprado, acao.erro])
  const autor = membros.find((pessoa) => pessoa.id === item.comprado_por)
  return <li className={`shopping-item ${item.comprado ? 'purchased' : ''}`} data-item-id={item.id} data-version={item.version}>
    {iniciaCarrinho && <h3 className="cart-heading">No carrinho</h3>}
    <div className="shopping-item-row"><button ref={botao} type="button" role="checkbox" aria-checked={item.comprado} aria-label={item.nome} aria-disabled={acao.pendente} className="purchase-check" onClick={() => { if (acao.pendente) return; manterFoco.current = true; acao.marcar(!item.comprado) }}><span>{item.comprado && <Check size={19} aria-hidden="true" />}</span></button>
      <div className="shopping-item-copy"><strong>{item.nome}</strong><small>{item.quantidade !== null && <span>{item.quantidade.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} · </span>}{CATEGORIAS_COMPRA.find((categoria) => categoria.valor === item.categoria)?.rotulo}{item.comprado && <span> · Marcado por {autor && !autor.removido_at ? autor.apelido : 'ex-membro'}</span>}</small>{acao.pendente && <small>Salvando…</small>}</div>
      <button className="icon-button" aria-label={`Editar ${item.nome}`} disabled={acao.pendente} onClick={editar}><Pencil size={18} aria-hidden="true" /></button>
    </div>
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
  </li>
}
