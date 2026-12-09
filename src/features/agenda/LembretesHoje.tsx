import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import type { ContextoAlcateia } from '../alcateia/alcateia-repository'
import { useAgenda, useInstanteAgenda } from './use-agenda'
import { agruparOcorrencias } from './agrupamento'
import { ocorrenciasPendentes } from './agenda-model'
import { hojeNoFuso, adicionarDias } from '../../shared/lib/datas'

export function LembretesHoje({ contexto }: { contexto: ContextoAlcateia }) {
  const consulta = useAgenda(contexto.vinculo.usuario_id ?? '', contexto.alcateia.id)
  const instante = useInstanteAgenda()
  if (!consulta.data) return null
  const hoje = hojeNoFuso('UTC', instante)
  const ocorrencias = ocorrenciasPendentes(consulta.data, adicionarDias(hoje, 1), adicionarDias(hoje, -1))
  const quantidade = agruparOcorrencias(ocorrencias, instante).hoje.length
  if (!quantidade) return null
  return <div className="today-reminder" role="status"><Bell size={18} aria-hidden="true" /><span>{quantidade === 1 ? '1 lembrete para hoje' : `${quantidade} lembretes para hoje`}</span><Link to="/agenda">Ver agenda</Link></div>
}
