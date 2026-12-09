import { diferencaDias, hojeNoFuso } from '../../shared/lib/datas'
import type { GrupoAgenda, OcorrenciaAgenda } from './agenda-types'

export function agruparOcorrencias(ocorrencias: OcorrenciaAgenda[], instante = new Date()): Record<GrupoAgenda, OcorrenciaAgenda[]> {
  const grupos: Record<GrupoAgenda, OcorrenciaAgenda[]> = { atrasados: [], hoje: [], proximos: [], futuros: [] }
  const diasPorFuso = new Map<string, string>()
  for (const ocorrencia of ocorrencias) {
    let hoje = diasPorFuso.get(ocorrencia.fuso)
    if (!hoje) { hoje = hojeNoFuso(ocorrencia.fuso, instante); diasPorFuso.set(ocorrencia.fuso, hoje) }
    const distancia = diferencaDias(hoje, ocorrencia.data)
    const grupo: GrupoAgenda = distancia < 0 ? 'atrasados' : distancia === 0 ? 'hoje' : distancia <= 7 ? 'proximos' : 'futuros'
    grupos[grupo].push(ocorrencia)
  }
  for (const grupo of Object.values(grupos)) grupo.sort((primeira, segunda) => primeira.data.localeCompare(segunda.data) || (primeira.horario ?? '').localeCompare(segunda.horario ?? '') || primeira.chave.localeCompare(segunda.chave))
  return grupos
}
