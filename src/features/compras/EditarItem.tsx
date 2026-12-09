import { useRef, useState, type FormEvent } from 'react'
import type { ItemCompra } from './compras-repository'
import { validarEntradaItem } from './compras-domain'
import { editarItem, excluirItem } from './compras-service'
import { useAcaoCompras } from './use-compras'
import { CamposItem } from './CamposItem'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'

export function EditarItem({ usuario, item, fechar }: { usuario: string; item: ItemCompra; fechar: () => void }) {
  const [base] = useState(item)
  const [nome, definirNome] = useState(base.nome)
  const [quantidade, definirQuantidade] = useState(base.quantidade?.toLocaleString('pt-BR', { useGrouping: false, maximumFractionDigits: 3 }) ?? '')
  const [categoria, definirCategoria] = useState(base.categoria)
  const [excluindo, definirExcluindo] = useState(false)
  const formulario = useRef<HTMLFormElement>(null)
  const acao = useAcaoCompras(usuario, item.alcateia_id, () => excluindo ? excluirItem(base) : editarItem(base, validarEntradaItem(nome, quantidade, categoria)), fechar)
  function enviar(evento: FormEvent) { evento.preventDefault(); acao.executar(undefined) }
  return <Confirmacao titulo={excluindo ? `Excluir ${base.nome}?` : 'Editar item'} cancelar={fechar} confirmar={() => { if (excluindo) acao.executar(undefined); else formulario.current?.requestSubmit() }} pendente={acao.pendente} rotulo={excluindo ? 'Excluir item' : 'Salvar item'}>
    {excluindo ? <p>O item sairá da lista de todos os membros da casa.</p> : <form ref={formulario} className="settings-form" onSubmit={enviar}><label>Nome do item<input required maxLength={120} value={nome} readOnly={acao.pendente} onChange={(evento) => definirNome(evento.target.value)} /></label><CamposItem quantidade={quantidade} categoria={categoria} definirQuantidade={definirQuantidade} definirCategoria={definirCategoria} pendente={acao.pendente} /><button hidden type="submit">Salvar</button><button type="button" className="text-button danger-text" disabled={acao.pendente} onClick={() => definirExcluindo(true)}>Excluir este item</button></form>}
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
  </Confirmacao>
}
