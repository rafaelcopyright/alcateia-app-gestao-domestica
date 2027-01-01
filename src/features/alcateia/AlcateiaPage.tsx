import { Link, Navigate } from 'react-router-dom'
import { useAlcateia } from './use-alcateia'
import { AppShell } from '../../shared/ui/AppShell'
import { EstadoPagina } from '../../shared/ui/EstadoPagina'
import { mensagemDeErro } from '../../shared/lib/erros'
import { GestaoMembros } from './GestaoMembros'
import { GestaoConvites } from './GestaoConvites'
import { ConfiguracoesAlcateia } from './ConfiguracoesAlcateia'
import { ExportarDados } from '../privacidade/ExportarDados'

import { TrocarAlcateia } from './TrocarAlcateia'

export function AlcateiaPage() {
  const consulta = useAlcateia()
  if (consulta.isPending) return <EstadoPagina titulo="Carregando sua Alcateia…" />
  if (consulta.isError && !consulta.data) return <EstadoPagina titulo="Não foi possível carregar" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  if (!consulta.data) return <Navigate to="/comecar" replace />
  const contexto = consulta.data
  return <AppShell contexto={contexto} titulo="Nossa Alcateia" descricao="Quem divide a casa, divide o cuidado.">
    <div className="settings-stack">
      <TrocarAlcateia key={contexto.alcateia.id} contexto={contexto} />
      <GestaoMembros contexto={contexto} />
      {contexto.vinculo.papel === 'admin' && <GestaoConvites familia={contexto.alcateia.id} lotada={contexto.membros.filter((membro) => !membro.removido_at).length >= 5} />}
      <ConfiguracoesAlcateia alcateia={contexto.alcateia} admin={contexto.vinculo.papel === 'admin'} />
      <ExportarDados usuarioId={contexto.vinculo.usuario_id ?? ''} />
      <Link className="button secondary" to="/privacidade">Privacidade e exclusão</Link>
    </div>
  </AppShell>
}
