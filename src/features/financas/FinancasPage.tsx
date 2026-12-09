import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Wallet } from 'lucide-react'
import { useAlcateia } from '../alcateia/use-alcateia'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import { AppShell } from '../../shared/ui/AppShell'
import { EstadoPagina } from '../../shared/ui/EstadoPagina'
import { mensagemDeErro } from '../../shared/lib/erros'
import { hojeNoFuso } from '../../shared/lib/datas'
import { useFinancas } from './use-financas'
import { agruparTransacoes, deslocarMes, resumirMes } from './financas-domain'
import { formatarBRL } from './dinheiro'
import type { DadosFinancas, Transacao } from './financas-repository'
import type { FiltroFinanceiro } from './financas-types'
import { FormularioTransacao } from './FormularioTransacao'
import { OrcamentoMensal } from './OrcamentoMensal'
import { TransacaoLinha } from './TransacaoLinha'

const FILTROS: { valor: FiltroFinanceiro; rotulo: string }[] = [{ valor: 'todos', rotulo: 'Todos' }, { valor: 'pendente', rotulo: 'Pendentes' }, { valor: 'pago', rotulo: 'Pagos' }]
function GrupoTransacoes({ titulo, transacoes, contexto, editar }: { titulo: string; transacoes: Transacao[]; contexto: ContextoAlcateia; editar: (transacao: Transacao) => void }) {
  const [limite, definirLimite] = useState(20)
  return <section className="section-panel"><div className="section-heading"><h2>{titulo}</h2><span className="muted">{transacoes.length}</span></div><ul className="finance-list">{transacoes.slice(0, limite).map((transacao) => <TransacaoLinha key={transacao.id} transacao={transacao} contexto={contexto} editar={() => editar(transacao)} />)}</ul>{transacoes.length > limite && <button className="text-button" onClick={() => definirLimite(limite + 20)}>Mostrar mais em {titulo}</button>}</section>
}
function ConteudoFinancas({ dados, contexto, mes }: { dados: DadosFinancas; contexto: ContextoAlcateia; mes: string }) {
  const [filtro, definirFiltro] = useState<FiltroFinanceiro>('todos')
  const [edicao, definirEdicao] = useState<Transacao | 'novo' | null>(null)
  const resumo = resumirMes(dados.transacoes, mes)
  const grupos = agruparTransacoes(dados.transacoes, mes, filtro)
  return <div className="finance-stack">
    <dl className="finance-summary" aria-label="Resumo do mês">
      <div><dt>Receitas</dt><dd>{formatarBRL(resumo.receitas)}</dd></div>
      <div><dt>Despesas</dt><dd>{formatarBRL(resumo.despesas)}</dd></div>
      <div className="balance-summary"><dt>Saldo previsto</dt><dd>{formatarBRL(resumo.saldo)}</dd>{resumo.saldo < 0n && <span>Despesas acima das receitas</span>}</div>
    </dl>
    <p className="form-note">Resumo e orçamento incluem todos os lançamentos do mês, pagos e pendentes. O filtro altera apenas a lista. Saldo previsto não é saldo bancário.</p>
    <OrcamentoMensal contexto={contexto} mes={mes} orcamento={dados.orcamento} despesas={resumo.despesas} />
    <div className="finance-toolbar"><div className="agenda-tabs" role="group" aria-label="Filtrar lançamentos">{FILTROS.map((opcao) => <button key={opcao.valor} aria-pressed={filtro === opcao.valor} onClick={() => definirFiltro(opcao.valor)}>{opcao.rotulo}</button>)}</div><button className="button primary" onClick={() => definirEdicao('novo')}><Plus size={18} aria-hidden="true" />Novo lançamento</button></div>
    {grupos.length === 0 && <div className="section-panel empty-list"><Wallet size={32} aria-hidden="true" /><h2>{dados.transacoes.length ? 'Nenhum lançamento neste filtro' : 'Comece o planejamento do mês'}</h2><p className="muted">{dados.transacoes.length ? 'Escolha outro status para ver os demais lançamentos.' : 'Registre uma entrada ou despesa para acompanhar o dinheiro da casa.'}</p></div>}
    {grupos.map((grupo) => <GrupoTransacoes key={grupo.valor + filtro} titulo={grupo.rotulo} transacoes={grupo.transacoes} contexto={contexto} editar={definirEdicao} />)}
    {edicao && <FormularioTransacao contexto={contexto} mes={mes} fechar={() => definirEdicao(null)} alterada={edicao !== 'novo' && dados.transacoes.find((transacao) => transacao.id === edicao.id)?.version !== edicao.version} {...(edicao === 'novo' ? {} : { transacao: edicao })} />}
  </div>
}
function DadosDoMes({ contexto, mes }: { contexto: ContextoAlcateia; mes: string }) {
  const consulta = useFinancas(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id, mes)
  if (consulta.isPending) return <EstadoPagina titulo="Carregando o mês…" />
  if (consulta.isError && !consulta.data) return <EstadoPagina titulo="Não foi possível carregar as finanças" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  if (!consulta.data) return null
  return <>{consulta.isError && <p role="alert" className="error-message">Não foi possível atualizar este mês. <button className="text-button" onClick={() => { void consulta.refetch() }}>Tentar novamente</button></p>}<ConteudoFinancas dados={consulta.data} contexto={contexto} mes={mes} /></>
}
function AreaFinancas({ contexto }: { contexto: ContextoAlcateia }) {
  const [mes, definirMes] = useState(() => hojeNoFuso(contexto.alcateia.fuso).slice(0, 7))
  return <><div className="month-selector"><button className="icon-button" aria-label="Mês anterior" disabled={mes === '1900-01'} onClick={() => definirMes(deslocarMes(mes, -1))}><ChevronLeft aria-hidden="true" /></button><label>Mês do planejamento<input type="month" min="1900-01" max="9999-12" required value={mes} onChange={(evento) => { if (evento.target.validity.valid && evento.target.value) definirMes(evento.target.value) }} /></label><button className="icon-button" aria-label="Próximo mês" disabled={mes === '9999-12'} onClick={() => definirMes(deslocarMes(mes, 1))}><ChevronRight aria-hidden="true" /></button></div><DadosDoMes key={mes} contexto={contexto} mes={mes} /></>
}
export function FinancasPage() {
  const consulta = useAlcateia()
  if (consulta.isPending) return <EstadoPagina titulo="Carregando sua Alcateia…" />
  if (consulta.isError && !consulta.data) return <EstadoPagina titulo="Não foi possível conferir seu acesso" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  if (!consulta.data) return <Navigate to="/comecar" replace />
  return <AppShell contexto={consulta.data} titulo="Finanças" descricao="Um plano em comum para o dinheiro da casa."><AreaFinancas contexto={consulta.data} /></AppShell>
}
