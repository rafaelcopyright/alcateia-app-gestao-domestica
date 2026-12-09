import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { CalendarDays, Plus } from 'lucide-react'
import { useAlcateia } from '../alcateia/use-alcateia'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import { AppShell } from '../../shared/ui/AppShell'
import { EstadoPagina } from '../../shared/ui/EstadoPagina'
import { mensagemDeErro } from '../../shared/lib/erros'
import { useAgenda, useInstanteAgenda } from './use-agenda'
import { hojeNoFuso, mesAncorado } from '../../shared/lib/datas'
import { agruparOcorrencias } from './agrupamento'
import { formatarData, ocorrenciasPendentes, versaoParaEdicao } from './agenda-model'
import type { DadosAgenda, Lembrete } from './agenda-repository'
import type { OcorrenciaAgenda } from './agenda-types'
import { FormularioLembrete } from './FormularioLembrete'
import { OcorrenciaLinha } from './OcorrenciaLinha'
import { HistoricoAgenda } from './HistoricoAgenda'
import { GestaoLembretes } from './GestaoLembretes'

function GrupoOcorrencias({ titulo, ocorrencias, dados, contexto, editar }: { titulo: string; ocorrencias: OcorrenciaAgenda[]; dados: DadosAgenda; contexto: ContextoAlcateia; editar: (lembrete: Lembrete) => void }) {
  const [quantidade, definirQuantidade] = useState(20)
  if (!ocorrencias.length) return null
  return <section className="section-panel"><div className="section-heading"><h2>{titulo}</h2><span className="muted">{ocorrencias.length}</span></div><ul className="agenda-list">{ocorrencias.slice(0, quantidade).map((ocorrencia) => {
    const lembrete = dados.lembretes.find((serie) => serie.id === ocorrencia.lembreteId)
    return lembrete && <OcorrenciaLinha key={ocorrencia.chave} ocorrencia={ocorrencia} lembrete={lembrete} contexto={contexto} editar={() => editar(lembrete)} />
  })}</ul>{quantidade < ocorrencias.length && <button className="text-button" onClick={() => definirQuantidade(quantidade + 20)}>Mostrar mais em {titulo}</button>}</section>
}
function ConteudoAgenda({ dados, contexto }: { dados: DadosAgenda; contexto: ContextoAlcateia }) {
  const instante = useInstanteAgenda()
  const hoje = hojeNoFuso(contexto.alcateia.fuso, instante)
  const [meses, definirMeses] = useState(12)
  const [aba, definirAba] = useState<'pendentes' | 'historico' | 'lembretes'>('pendentes')
  const [edicao, definirEdicao] = useState<Lembrete | 'novo' | null>(null)
  const limite = mesAncorado(hoje, meses)
  const grupos = agruparOcorrencias(ocorrenciasPendentes(dados, limite), instante)
  const total = Object.values(grupos).reduce((soma, grupo) => soma + grupo.length, 0)
  const versaoEdicao = edicao && edicao !== 'novo' ? versaoParaEdicao(edicao, dados.versoes, hoje) : undefined
  return <div className="agenda-stack">
    <div className="agenda-toolbar"><div className="agenda-tabs" role="group" aria-label="Visualização da agenda"><button aria-pressed={aba === 'pendentes'} onClick={() => definirAba('pendentes')}>Pendentes</button><button aria-pressed={aba === 'historico'} onClick={() => definirAba('historico')}>Histórico</button><button aria-pressed={aba === 'lembretes'} onClick={() => definirAba('lembretes')}>Lembretes</button></div><button className="button primary" onClick={() => definirEdicao('novo')}><Plus size={18} aria-hidden="true" />Novo lembrete</button></div>
    {aba === 'pendentes' && <><p className="form-note">Recorrências até {formatarData(limite)}. Todos os atrasados e eventos únicos futuros estão incluídos.</p>{total === 0 && <div className="section-panel empty-list"><CalendarDays size={32} aria-hidden="true" /><h2>Tudo em dia por aqui</h2><p className="muted">Adicione compromissos, contas a vencer e cuidados com a casa.</p></div>}<GrupoOcorrencias titulo="Atrasados" ocorrencias={grupos.atrasados} dados={dados} contexto={contexto} editar={definirEdicao} /><GrupoOcorrencias titulo="Hoje" ocorrencias={grupos.hoje} dados={dados} contexto={contexto} editar={definirEdicao} /><GrupoOcorrencias titulo="Próximos 7 dias" ocorrencias={grupos.proximos} dados={dados} contexto={contexto} editar={definirEdicao} /><GrupoOcorrencias titulo="Futuros" ocorrencias={grupos.futuros} dados={dados} contexto={contexto} editar={definirEdicao} />{Number(limite.slice(0, 4)) < 9998 && <button className="button secondary" onClick={() => definirMeses(meses + 12)}>Ver mais 12 meses de recorrências</button>}</>}
    {aba === 'historico' && <HistoricoAgenda dados={dados} contexto={contexto} />}
    {aba === 'lembretes' && <GestaoLembretes dados={dados} contexto={contexto} editar={definirEdicao} />}
    {edicao && <FormularioLembrete contexto={contexto} fechar={() => definirEdicao(null)} {...(edicao === 'novo' ? {} : { lembrete: edicao })} {...(versaoEdicao ? { versao: versaoEdicao } : {})} />}
  </div>
}
function AreaAgenda({ contexto }: { contexto: ContextoAlcateia }) {
  const consulta = useAgenda(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id)
  if (consulta.isPending) return <EstadoPagina titulo="Carregando sua agenda…" />
  if (consulta.isError && !consulta.data) return <EstadoPagina titulo="Não foi possível carregar a agenda" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  if (!consulta.data) return null
  return <>{consulta.isError && <p role="alert" className="error-message">Não foi possível atualizar a agenda. <button className="text-button" onClick={() => { void consulta.refetch() }}>Tentar novamente</button></p>}<ConteudoAgenda dados={consulta.data} contexto={contexto} /></>
}
export function AgendaPage() {
  const consulta = useAlcateia()
  if (consulta.isPending) return <EstadoPagina titulo="Carregando sua Alcateia…" />
  if (consulta.isError && !consulta.data) return <EstadoPagina titulo="Não foi possível conferir seu acesso" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  if (!consulta.data) return <Navigate to="/comecar" replace />
  return <AppShell contexto={consulta.data} titulo="Agenda" descricao="Os compromissos e cuidados que fazem a casa funcionar."><AreaAgenda contexto={consulta.data} /></AppShell>
}
