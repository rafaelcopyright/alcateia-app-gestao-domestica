import { useState } from 'react'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import type { ConclusaoLembrete, DadosAgenda } from './agenda-repository'
import { formatarData, podeReabrir, tituloHistorico } from './agenda-model'
import { reabrirOcorrencia } from './agenda-service'
import { useAcaoAgenda } from './use-agenda'
import { mensagemDeErro } from '../../shared/lib/erros'

function ConclusaoLinha({ conclusao, dados, contexto }: { conclusao: ConclusaoLembrete; dados: DadosAgenda; contexto: ContextoAlcateia }) {
  const acao = useAcaoAgenda(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id, () => reabrirOcorrencia(conclusao))
  const autor = contexto.membros.find((membro) => membro.id === conclusao.concluido_por && !membro.removido_at)?.apelido ?? 'Ex-membro'
  return <li className="agenda-item"><div className="agenda-item-row"><div className="shopping-item-copy"><strong>{tituloHistorico(conclusao)}</strong><small className="muted">Data: {formatarData(conclusao.data_ocorrencia)} · Concluído por {autor}</small><small className="muted">{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: contexto.alcateia.fuso }).format(new Date(conclusao.concluido_em))}</small></div>{podeReabrir(conclusao, dados) ? <button className="text-button" disabled={acao.pendente} onClick={() => acao.executar(undefined)}>Desfazer</button> : <small className="muted">Histórico preservado</small>}</div>{acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}</li>
}
export function HistoricoAgenda({ dados, contexto }: { dados: DadosAgenda; contexto: ContextoAlcateia }) {
  const [limite, definirLimite] = useState(20)
  const conclusoes = dados.conclusoes.filter((conclusao) => !conclusao.deleted_at).sort((a, b) => b.concluido_em.localeCompare(a.concluido_em) || a.id.localeCompare(b.id))
  return <section className="section-panel"><div className="section-heading"><h2>Histórico de conclusões</h2><span className="muted">{conclusoes.length}</span></div>{conclusoes.length === 0 ? <p className="muted">As tarefas concluídas aparecerão aqui.</p> : <ul className="agenda-list">{conclusoes.slice(0, limite).map((conclusao) => <ConclusaoLinha key={conclusao.id} conclusao={conclusao} dados={dados} contexto={contexto} />)}</ul>}{limite < conclusoes.length && <button className="text-button" onClick={() => definirLimite(limite + 20)}>Mostrar mais conclusões</button>}</section>
}
