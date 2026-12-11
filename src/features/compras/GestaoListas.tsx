import { criarIdentificador } from '../../shared/lib/identificadores'
import { useRef, useState, type FormEvent } from 'react'
import { Plus, Pin } from 'lucide-react'
import type { ListaCompra } from './compras-repository'
import { criarLista, excluirLista, fixarLista, renomearLista } from './compras-service'
import { useAcaoCompras } from './use-compras'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'

type AcaoLista = { tipo: 'criar' | 'renomear' | 'excluir'; lista: ListaCompra }

function DialogoLista({ usuario, alvo, fechar, selecionar }: { usuario: string; alvo: AcaoLista; fechar: () => void; selecionar: (id: string) => void }) {
  const [nome, definirNome] = useState(alvo.tipo === 'criar' ? '' : alvo.lista.nome)
  const operacao = useRef({ nome: '', id: '' })
  const formulario = useRef<HTMLFormElement>(null)
  const acao = useAcaoCompras(usuario, alvo.lista.alcateia_id, async () => {
    if (alvo.tipo === 'excluir') return excluirLista(alvo.lista)
    if (!nome.trim() || nome.trim().length > 80) throw new Error('nome_lista_invalido')
    if (alvo.tipo === 'renomear') return renomearLista(alvo.lista, nome)
    if (operacao.current.nome !== nome.trim()) operacao.current = { nome: nome.trim(), id: criarIdentificador() }
    await criarLista(alvo.lista.alcateia_id, operacao.current.id, nome)
    return operacao.current.id
  }, (id) => { if (id) selecionar(id); fechar() })
  function enviar(evento: FormEvent) { evento.preventDefault(); acao.executar(undefined) }
  return <Confirmacao titulo={alvo.tipo === 'criar' ? 'Nova lista' : alvo.tipo === 'renomear' ? 'Renomear lista' : `Excluir ${alvo.lista.nome}?`} cancelar={fechar} confirmar={() => { if (alvo.tipo === 'excluir') acao.executar(undefined); else formulario.current?.requestSubmit() }} pendente={acao.pendente} rotulo={alvo.tipo === 'excluir' ? 'Excluir lista' : 'Salvar lista'}>
    {alvo.tipo === 'excluir' ? <p>A lista e seus itens sairão da visão de todos. Se ela for a principal, outra lista será fixada automaticamente.</p> : <form ref={formulario} onSubmit={enviar}><label>Nome da lista<input required maxLength={80} value={nome} readOnly={acao.pendente} onChange={(evento) => definirNome(evento.target.value)} /></label><button hidden type="submit">Salvar</button></form>}
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
  </Confirmacao>
}

export function GestaoListas({ usuario, listas, selecionada, selecionar }: { usuario: string; listas: ListaCompra[]; selecionada: ListaCompra; selecionar: (id: string) => void }) {
  const [alvo, definirAlvo] = useState<AcaoLista | null>(null)
  const fixar = useAcaoCompras(usuario, selecionada.alcateia_id, fixarLista, () => undefined)
  return <section className="list-selector" aria-label="Suas listas de compras"><div className="list-selector-main"><label>Lista de compras<select value={selecionada.id} onChange={(evento) => selecionar(evento.target.value)}>{listas.map((lista) => <option key={lista.id} value={lista.id}>{lista.nome}{lista.principal ? ' · Principal' : ''}</option>)}</select></label><button className="button secondary" onClick={() => definirAlvo({ tipo: 'criar', lista: selecionada })}><Plus size={18} aria-hidden="true" />Nova lista</button></div>
    <div className="list-options">{selecionada.principal ? <span className="principal-label"><Pin size={14} aria-hidden="true" />Lista principal</span> : <button className="text-button" disabled={fixar.pendente} onClick={() => fixar.executar(selecionada)}>Fixar como principal</button>}<button className="text-button" onClick={() => definirAlvo({ tipo: 'renomear', lista: selecionada })}>Renomear lista</button><button className="text-button danger-text" onClick={() => definirAlvo({ tipo: 'excluir', lista: selecionada })}>Excluir lista</button></div>
    {fixar.erro && <p className="error-message" role="alert">{mensagemDeErro(fixar.erro)}</p>}
    {alvo && <DialogoLista usuario={usuario} alvo={alvo} fechar={() => definirAlvo(null)} selecionar={selecionar} />}
  </section>
}
