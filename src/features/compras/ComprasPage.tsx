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
  if (consulta.isPending) return <EstadoPagina titulo="Carregando suas listas…" />
  if (consulta.isError) return <EstadoPagina titulo="Não foi possível carregar as compras" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  const selecionada = consulta.data.find((lista) => lista.id === listaId) ?? consulta.data.find((lista) => lista.principal) ?? consulta.data[0]
  if (!selecionada) return <EstadoPagina titulo="Nenhuma lista disponível" mensagem="Atualize os dados para recuperar sua lista principal." tentarNovamente={() => { void consulta.refetch() }} />
  return <div className="purchases-stack"><GestaoListas usuario={usuario} listas={consulta.data} selecionada={selecionada} selecionar={definirListaId} /><ItensLista key={selecionada.id} usuario={usuario} lista={selecionada} /></div>
}

export function ComprasPage() {
  const consulta = useAlcateia()
  if (consulta.isPending) return <EstadoPagina titulo="Carregando sua Alcateia…" />
  if (consulta.isError) return <EstadoPagina titulo="Não foi possível conferir seu acesso" mensagem={mensagemDeErro(consulta.error)} tentarNovamente={() => { void consulta.refetch() }} />
  if (!consulta.data) return <Navigate to="/comecar" replace />
  return <AppShell contexto={consulta.data} titulo="Compras" descricao="O que falta em casa, em uma lista de todos."><AreaCompras contexto={consulta.data} /></AppShell>
}
