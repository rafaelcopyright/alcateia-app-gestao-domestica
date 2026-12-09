import { useRef, useState } from 'react'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import type { DadosAgenda, Lembrete } from './agenda-repository'
import { formatarData, versaoParaEdicao } from './agenda-model'
import { encerrarLembrete, excluirLembrete } from './agenda-service'
import { hojeNoFuso, MAIOR_DATA } from '../../shared/lib/datas'
import { useAcaoAgenda } from './use-agenda'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'

function EncerrarOuExcluir({ contexto, lembrete, excluir, fechar }: { contexto: ContextoAlcateia; lembrete: Lembrete; excluir: boolean; fechar: () => void }) {
  const hoje = hojeNoFuso(contexto.alcateia.fuso)
  const [data, definirData] = useState(lembrete.encerrado_em && lembrete.encerrado_em >= hoje ? lembrete.encerrado_em : hoje)
  const formulario = useRef<HTMLFormElement>(null)
  const acao = useAcaoAgenda(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id, () => excluir ? excluirLembrete(lembrete) : encerrarLembrete(lembrete, data), fechar)
  return <Confirmacao titulo={excluir ? 'Excluir lembrete?' : 'Definir última data'} cancelar={fechar} confirmar={() => excluir ? acao.executar(undefined) : formulario.current?.requestSubmit()} pendente={acao.pendente} rotulo={excluir ? 'Excluir lembrete' : 'Salvar encerramento'}>
    {excluir ? <p>Todas as ocorrências pendentes deste lembrete sairão da agenda da família. As conclusões continuam no histórico.</p> : <form ref={formulario} className="settings-form" onSubmit={(evento) => { evento.preventDefault(); acao.executar(undefined) }}><label>Último dia<input required type="date" min={hoje} max={MAIOR_DATA} value={data} readOnly={acao.pendente} onChange={(evento) => definirData(evento.target.value)} /></label><p className="form-note">Ocorrências até esse dia continuam disponíveis. As posteriores deixam de aparecer. Você pode estender essa data depois.</p><button hidden type="submit">Salvar</button></form>}
    {acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
  </Confirmacao>
}
export function GestaoLembretes({ dados, contexto, editar }: { dados: DadosAgenda; contexto: ContextoAlcateia; editar: (lembrete: Lembrete) => void }) {
  const [alvo, definirAlvo] = useState<{ lembrete: Lembrete; excluir: boolean } | null>(null)
  const ativos = dados.lembretes.filter((lembrete) => !lembrete.deleted_at)
  const hoje = hojeNoFuso(contexto.alcateia.fuso)
  return <section className="section-panel"><div className="section-heading"><h2>Seus lembretes</h2><span className="muted">{ativos.length}</span></div>{ativos.length === 0 && <p className="muted">Crie o primeiro lembrete para organizar a rotina da casa.</p>}<ul className="agenda-list">{ativos.map((lembrete) => {
    const versao = versaoParaEdicao(lembrete, dados.versoes, hoje)
    return <li key={lembrete.id} className="agenda-item"><div className="agenda-item-row"><div className="shopping-item-copy"><strong>{versao?.titulo ?? 'Lembrete'}</strong><small className="muted">{lembrete.encerrado_em ? `Até ${formatarData(lembrete.encerrado_em)}` : 'Sem data de encerramento'}</small></div></div><div className="list-options"><button className="text-button" onClick={() => editar(lembrete)}>Editar</button><button className="text-button" onClick={() => definirAlvo({ lembrete, excluir: false })}>{lembrete.encerrado_em ? 'Alterar encerramento' : 'Encerrar'}</button><button className="text-button danger-text" onClick={() => definirAlvo({ lembrete, excluir: true })}>Excluir</button></div></li>
  })}</ul>{alvo && <EncerrarOuExcluir contexto={contexto} lembrete={alvo.lembrete} excluir={alvo.excluir} fechar={() => definirAlvo(null)} />}</section>
}
