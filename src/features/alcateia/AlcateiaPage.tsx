import { Navigate } from 'react-router-dom'
import { useAlcateia } from './use-alcateia'
import { AppShell } from '../../shared/ui/AppShell'
import { EstadoPagina } from '../../shared/ui/EstadoPagina'
import { mensagemDeErro } from '../../shared/lib/erros'

export function AlcateiaPage() {
  const consulta = useAlcateia()
  if (consulta.isPending) return <EstadoPagina titulo="Carregando sua Alcateia…" />
  if (consulta.isError) return <EstadoPagina titulo="Não foi possível carregar" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  if (!consulta.data) return <Navigate to="/comecar" replace />
  const contexto = consulta.data
  return <AppShell contexto={contexto} titulo="Nossa Alcateia" descricao="Quem divide a casa, divide o cuidado.">
    <section className="section-panel" aria-labelledby="membros-titulo"><div className="section-heading"><h2 id="membros-titulo">Pessoas da casa</h2><span className="muted">Até 5 membros</span></div>
      <ul className="member-list">{contexto.membros.filter((membro) => !membro.removido_at).map((membro) => <li key={membro.id}><span className="avatar">{membro.apelido.slice(0, 1)}</span><div><strong>{membro.apelido}{membro.id === contexto.vinculo.id ? ' (você)' : ''}</strong><small>{membro.papel === 'admin' ? 'Administrador' : 'Membro'}</small></div></li>)}</ul>
    </section>
  </AppShell>
}
