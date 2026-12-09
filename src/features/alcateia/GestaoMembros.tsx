import { useState } from 'react'
import type { ContextoAlcateia, Membro } from './alcateia-repository'
import { alterarPapel, removerMembro } from './administracao-service'
import { useAcaoAlcateia } from './use-acao-alcateia'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'

interface AcaoMembro { membro: Membro; tipo: 'promover' | 'rebaixar' | 'remover' }

function ConfirmarMembro({ alvo, proprio, fechar }: { alvo: AcaoMembro; proprio: boolean; fechar: () => void }) {
  const acao = useAcaoAlcateia(() => alvo.tipo === 'remover' ? removerMembro(alvo.membro) : alterarPapel(alvo.membro, alvo.tipo === 'promover' ? 'admin' : 'membro'), fechar)
  const titulo = alvo.tipo === 'remover' ? (proprio ? 'Sair da Alcateia?' : `Remover ${alvo.membro.apelido}?`) : alvo.tipo === 'promover' ? `Promover ${alvo.membro.apelido}?` : `Retirar administração de ${alvo.membro.apelido}?`
  return <Confirmacao titulo={titulo} cancelar={fechar} confirmar={() => acao.executar(undefined)} pendente={acao.pendente}>
    <p>{alvo.tipo === 'remover' ? 'O acesso aos dados compartilhados será encerrado. A conta pessoal continuará existindo. Para voltar, será necessário um novo convite.' : alvo.tipo === 'promover' ? 'Administradores podem convidar e remover pessoas, alterar configurações e excluir a Alcateia.' : 'Esta pessoa continuará na casa como membro, sem acesso à administração.'}</p>
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
  </Confirmacao>
}

export function GestaoMembros({ contexto }: { contexto: ContextoAlcateia }) {
  const [alvo, definirAlvo] = useState<AcaoMembro | null>(null)
  const admin = contexto.vinculo.papel === 'admin'
  const membros = contexto.membros.filter((membro) => !membro.removido_at)
  return <section className="section-panel" aria-labelledby="membros-titulo">
    <div className="section-heading"><h2 id="membros-titulo">Pessoas da casa</h2><span className="muted">{membros.length} de 5 membros</span></div>
    <ul className="member-list">{membros.map((membro) => <li key={membro.id}>
      <span className="avatar" aria-hidden="true">{membro.apelido.slice(0, 1)}</span><div className="member-name"><strong>{membro.apelido}{membro.id === contexto.vinculo.id ? ' (você)' : ''}</strong><small>{membro.papel === 'admin' ? 'Administrador' : 'Membro'}</small></div>
      <div className="member-actions">{admin && <button className="text-button" onClick={() => definirAlvo({ membro, tipo: membro.papel === 'admin' ? 'rebaixar' : 'promover' })}>{membro.papel === 'admin' ? 'Retirar admin' : 'Tornar admin'}</button>}{(admin || membro.id === contexto.vinculo.id) && <button className="text-button danger-text" onClick={() => definirAlvo({ membro, tipo: 'remover' })}>{membro.id === contexto.vinculo.id ? 'Sair da Alcateia' : 'Remover'}</button>}</div>
    </li>)}</ul>
    {alvo && <ConfirmarMembro alvo={alvo} proprio={alvo.membro.id === contexto.vinculo.id} fechar={() => definirAlvo(null)} />}
  </section>
}
