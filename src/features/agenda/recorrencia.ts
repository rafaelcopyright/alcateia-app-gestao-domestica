import { adicionarDias, dataCivil, diferencaDias, diferencaMeses, mesAncorado } from '../../shared/lib/datas'
import type { IntervaloAgenda, OcorrenciaAgenda, SerieAgenda, VersaoAgenda } from './agenda-types'

function datasRecorrentes(versao: VersaoAgenda, de: string, ate: string): string[] {
  if (de > ate) return []
  if (versao.recorrencia === 'unico') return versao.ancora >= de && versao.ancora <= ate ? [versao.ancora] : []
  const datas: string[] = []
  if (versao.recorrencia === 'semanal') {
    const inicio = Math.max(0, Math.ceil(diferencaDias(versao.ancora, de) / 7))
    const fim = Math.floor(diferencaDias(versao.ancora, ate) / 7)
    for (let semana = inicio; semana <= fim; semana += 1) datas.push(adicionarDias(versao.ancora, semana * 7))
    return datas
  }
  const inicio = Math.max(0, diferencaMeses(versao.ancora, de))
  const fim = diferencaMeses(versao.ancora, ate)
  for (let mes = inicio; mes <= fim; mes += 1) {
    const data = mesAncorado(versao.ancora, mes)
    if (data >= de && data <= ate) datas.push(data)
  }
  return datas
}

function versoesVigentes(serie: SerieAgenda, versoes: VersaoAgenda[]): VersaoAgenda[] {
  const vigentes = versoes.filter((versao) => versao.lembreteId === serie.id && !versao.substituida).sort((primeira, segunda) => primeira.inicio.localeCompare(segunda.inicio))
  for (const [indice, versao] of vigentes.entries()) {
    dataCivil(versao.inicio); dataCivil(versao.ancora)
    if (versao.fim && (dataCivil(versao.fim) <= versao.inicio)) throw new Error('vigencia_invalida')
    const anterior = vigentes[indice - 1]
    if (anterior && (!anterior.fim || anterior.fim > versao.inicio)) throw new Error('vigencia_sobreposta')
  }
  return vigentes
}

export function gerarOcorrencias(serie: SerieAgenda, versoes: VersaoAgenda[], intervalo: IntervaloAgenda, concluidas: ReadonlySet<string> = new Set()): OcorrenciaAgenda[] {
  dataCivil(intervalo.de); dataCivil(intervalo.ate)
  if (intervalo.de > intervalo.ate) throw new Error('intervalo_invalido')
  if (serie.encerradoEm) dataCivil(serie.encerradoEm)
  const ocorrencias: OcorrenciaAgenda[] = []
  for (const versao of versoesVigentes(serie, versoes)) {
    const de = [intervalo.de, versao.inicio, versao.ancora].sort().at(-1) ?? intervalo.de
    const limites = [intervalo.ate]
    if (versao.fim) limites.push(adicionarDias(versao.fim, -1))
    if (serie.encerradoEm) limites.push(serie.encerradoEm)
    const ate = limites.sort()[0] ?? intervalo.ate
    for (const data of datasRecorrentes(versao, de, ate)) {
      const chave = `${serie.id}:${data}`
      if (concluidas.has(chave)) continue
      ocorrencias.push({ chave, lembreteId: serie.id, versaoId: versao.id, data, titulo: versao.titulo, horario: versao.horario, responsavelId: versao.responsavelId, fuso: versao.fuso, recorrencia: versao.recorrencia })
    }
  }
  return ocorrencias.sort((primeira, segunda) => primeira.data.localeCompare(segunda.data) || (primeira.horario ?? '').localeCompare(segunda.horario ?? '') || primeira.chave.localeCompare(segunda.chave))
}
