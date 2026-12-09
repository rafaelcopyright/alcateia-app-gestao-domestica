import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAlcateia } from '../alcateia/use-alcateia'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import { AppShell } from '../../shared/ui/AppShell'
import { EstadoPagina } from '../../shared/ui/EstadoPagina'
import { mensagemDeErro } from '../../shared/lib/erros'
import { useListas } from './use-compras'
import { GestaoListas } from './GestaoListas'
import { ItensLista } from './ItensLista'

function AreaCompras({ contexto }: { contexto: ContextoAlcateia }) {
  const usuario = contexto.vinculo.usuario_id ?? ''
  const consulta = useListas(usuario, contexto.alcateia.id)
  const [listaId, definirListaId] = useState('')
  const [modo, definirModo] = useState(false)
  if (consulta.isPending) return <EstadoPagina titulo="Carregando suas listas…" />
  if (consulta.isError && !consulta.data) return <EstadoPagina titulo="Não foi possível carregar as compras" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  const listas = consulta.data ?? []
  const selecionada = listas.find((lista) => lista.id === listaId) ?? listas.find((lista) => lista.principal) ?? listas[0]
  if (!selecionada) return <EstadoPagina titulo="Nenhuma lista disponível" mensagem="Atualize os dados para recuperar sua lista principal." tentarNovamente={() => { void consulta.refetch() }} />
  return <div className="purchases-stack">{consulta.isError && <p role="alert" className="error-message">Não foi possível atualizar as listas. <button className="text-button" onClick={() => { void consulta.refetch() }}>Tentar novamente</button></p>}<div hidden={modo}><GestaoListas usuario={usuario} listas={listas} selecionada={selecionada} selecionar={definirListaId} /></div><ItensLista key={selecionada.id} usuario={usuario} lista={selecionada} contexto={contexto} modo={modo} alternarModo={() => definirModo(!modo)} /></div>
}

export function ComprasPage() {
  const consulta = useAlcateia()
  if (consulta.isPending) return <EstadoPagina titulo="Carregando sua Alcateia…" />
  if (consulta.isError && !consulta.data) return <EstadoPagina titulo="Não foi possível conferir seu acesso" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  if (!consulta.data) return <Navigate to="/comecar" replace />
  return <AppShell contexto={consulta.data} titulo="Compras" descricao="O que falta em casa, em uma lista de todos."><AreaCompras contexto={consulta.data} /></AppShell>
}
