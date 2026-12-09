import { useState, type FormEvent } from 'react'
import type { Alcateia } from './alcateia-repository'
import { configurarAlcateia } from './administracao-service'
import { useAcaoAlcateia } from './use-acao-alcateia'
import { mensagemDeErro } from '../../shared/lib/erros'

function FormularioConfiguracao({ alcateia, fechar }: { alcateia: Alcateia; fechar: () => void }) {
  const [base] = useState(alcateia)
  const [nome, definirNome] = useState(base.nome)
  const [fuso, definirFuso] = useState(base.fuso)
  const acao = useAcaoAlcateia(() => configurarAlcateia(base, nome, fuso), fechar)
  function enviar(evento: FormEvent) { evento.preventDefault(); acao.executar(undefined) }
  return <form className="settings-form" onSubmit={enviar}>
    <label>Nome da Alcateia<input value={nome} onChange={(evento) => definirNome(evento.target.value)} required minLength={2} maxLength={80} /></label>
    <label>Fuso horário<input value={fuso} onChange={(evento) => definirFuso(evento.target.value)} required list="fusos" aria-describedby="fuso-ajuda" /></label>
    <datalist id="fusos">{['America/Sao_Paulo', 'America/Manaus', 'America/Rio_Branco', 'America/Noronha', 'Europe/Lisbon'].map((valor) => <option key={valor} value={valor} />)}</datalist>
    <p id="fuso-ajuda" className="form-note">Use um fuso como America/Sao_Paulo. Ele define o dia e o horário da agenda da casa.</p>
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
    <div className="actions-row"><button className="button primary" disabled={acao.pendente}>{acao.pendente ? 'Salvando…' : 'Salvar configurações'}</button><button type="button" className="button secondary" onClick={fechar} disabled={acao.pendente}>Fechar edição</button></div>
  </form>
}

export function ConfiguracoesAlcateia({ alcateia, admin }: { alcateia: Alcateia; admin: boolean }) {
  const [editando, definirEditando] = useState(false)
  return <section className="section-panel" aria-labelledby="configuracoes-titulo">
    <div className="section-heading"><h2 id="configuracoes-titulo">Sobre a casa</h2>{admin && !editando && <button className="text-button" onClick={() => definirEditando(true)}>Editar configurações</button>}</div>
    {admin && editando ? <FormularioConfiguracao alcateia={alcateia} fechar={() => definirEditando(false)} /> : <dl className="settings-details"><div><dt>Nome</dt><dd>{alcateia.nome}</dd></div><div><dt>Fuso horário</dt><dd>{alcateia.fuso}</dd></div></dl>}
  </section>
}
