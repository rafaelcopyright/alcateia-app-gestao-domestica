import { useRef, useState } from 'react'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import { Confirmacao } from '../../shared/ui/Confirmacao'
import { mensagemDeErro } from '../../shared/lib/erros'
import type { Orcamento } from './financas-repository'
import { calcularOrcamento, formatarPercentual } from './financas-domain'
import { formatarBRL, valorParaEdicao } from './dinheiro'
import { definirOrcamento } from './financas-service'
import { useAcaoFinanceira } from './use-financas'

function FormularioOrcamento({ contexto, mes, orcamento, fechar }: { contexto: ContextoAlcateia; mes: string; orcamento: Orcamento | null; fechar: () => void }) {
  const [base] = useState(orcamento)
  const [valor, definirValor] = useState(base?.limite_centavos ? valorParaEdicao(base.limite_centavos) : '')
  const [semOrcamento, definirSemOrcamento] = useState(false)
  const formulario = useRef<HTMLFormElement>(null)
  const acao = useAcaoFinanceira(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id, () => definirOrcamento(contexto.alcateia.id, mes, base?.version ?? 0, semOrcamento ? null : valor), fechar)
  return <Confirmacao titulo="Orçamento do mês" cancelar={fechar} confirmar={() => formulario.current?.requestSubmit()} pendente={acao.pendente} rotulo="Salvar orçamento">
    {(base?.version ?? 0) !== (orcamento?.version ?? 0) && <p role="alert" className="sync-banner">O orçamento mudou. Cancele e abra novamente para conferir o novo limite.</p>}
    <form ref={formulario} className="settings-form" onSubmit={(evento) => { evento.preventDefault(); acao.executar() }}>
      <label>Limite de despesas (R$)<input required={!semOrcamento} disabled={acao.pendente || semOrcamento} inputMode="decimal" maxLength={20} value={valor} onChange={(evento) => definirValor(evento.target.value)} /></label>
      <label className="finance-checkbox"><input type="checkbox" checked={semOrcamento} disabled={acao.pendente} onChange={(evento) => definirSemOrcamento(evento.target.checked)} />Deixar este mês sem orçamento</label>
      <p className="form-note">O limite considera todas as despesas do mês, pagas e pendentes. Os lançamentos são preservados ao retirar o orçamento.</p>
      <button hidden type="submit">Salvar</button>
    </form>{acao.erro && <p role="alert" className="error-message">{mensagemDeErro(acao.erro)}</p>}
  </Confirmacao>
}
export function OrcamentoMensal({ contexto, mes, orcamento, despesas }: { contexto: ContextoAlcateia; mes: string; orcamento: Orcamento | null; despesas: bigint }) {
  const [editando, definirEditando] = useState(false)
  const estado = calcularOrcamento(despesas, orcamento?.limite_centavos ?? null)
  return <section className="section-panel budget-panel" aria-label="Orçamento mensal">
    <div className="section-heading"><h2>Orçamento mensal</h2>{contexto.vinculo.papel === 'admin' && <button className="text-button" onClick={() => definirEditando(true)}>{estado.situacao === 'nao_definido' ? 'Definir orçamento' : 'Editar orçamento'}</button>}</div>
    {estado.situacao === 'nao_definido' ? <p className="muted">Sem orçamento definido para este mês.{contexto.vinculo.papel !== 'admin' && ' Um administrador pode definir o limite da casa.'}</p> : <>
      <div className="budget-values"><strong>{formatarBRL(despesas)} <span className="muted">de {formatarBRL(estado.limite)}</span></strong><span>{formatarPercentual(estado.percentualDecimos)}</span></div>
      <progress className="shopping-progress" max={100} value={estado.progresso} aria-label="Consumo do orçamento" />
      <p className={estado.situacao === 'excedido' ? 'finance-warning' : 'muted'}>{estado.situacao === 'excedido' ? 'Limite ultrapassado em ' + formatarBRL(-estado.restante) : estado.situacao === 'atingido' ? 'O orçamento do mês foi totalmente utilizado.' : 'Disponível no orçamento: ' + formatarBRL(estado.restante)}</p>
    </>}
    {editando && <FormularioOrcamento contexto={contexto} mes={mes} orcamento={orcamento} fechar={() => definirEditando(false)} />}
  </section>
}
