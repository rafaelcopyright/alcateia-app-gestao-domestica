import { criarIdentificador } from '../../shared/lib/identificadores'
import { useRef, useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import type { ListaCompra } from './compras-repository'
import { validarEntradaItem } from './compras-domain'
import { adicionarItem } from './compras-service'
import { useAcaoCompras } from './use-compras'
import { CamposItem } from './CamposItem'
import { mensagemDeErro } from '../../shared/lib/erros'

export function AdicionarItem({ usuario, lista }: { usuario: string; lista: ListaCompra }) {
  const [nome, definirNome] = useState('')
  const [quantidade, definirQuantidade] = useState('')
  const [categoria, definirCategoria] = useState('outros')
  const [mensagem, definirMensagem] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const operacao = useRef({ payload: '', id: '' })
  const acao = useAcaoCompras(usuario, lista.alcateia_id, async () => {
    const entrada = validarEntradaItem(nome, quantidade, categoria)
    const payload = JSON.stringify(entrada)
    if (operacao.current.payload !== payload) operacao.current = { payload, id: criarIdentificador() }
    return adicionarItem(lista, operacao.current.id, entrada)
  }, () => {
    definirMensagem(`${nome.trim()} adicionado.`)
    definirNome(''); definirQuantidade(''); operacao.current = { payload: '', id: '' }
    input.current?.focus()
  })
  function enviar(evento: FormEvent) { evento.preventDefault(); definirMensagem(''); acao.executar(undefined) }
  return <form className="quick-add" onSubmit={enviar} aria-label="Adicionar item à lista">
    <label htmlFor="novo-item">O que está faltando?</label><div className="quick-add-row"><input id="novo-item" aria-label="Novo item" ref={input} autoComplete="off" required maxLength={120} placeholder="Ex.: café, leite, pão…" readOnly={acao.pendente} value={nome} onChange={(evento) => definirNome(evento.target.value)} /><button className="button primary" disabled={acao.pendente} aria-label="Adicionar item"><Plus size={20} aria-hidden="true" /><span>Adicionar</span></button></div>
    <details><summary>Quantidade e categoria</summary><CamposItem quantidade={quantidade} categoria={categoria} definirQuantidade={definirQuantidade} definirCategoria={definirCategoria} pendente={acao.pendente} /></details>
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
    {mensagem && <span role="status" className="form-note">{mensagem}</span>}
  </form>
}
