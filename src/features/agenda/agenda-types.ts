export type Recorrencia = 'unico' | 'semanal' | 'mensal'
export interface SerieAgenda { id: string; encerradoEm: string | null }
export interface VersaoAgenda {
  id: string
  lembreteId: string
  inicio: string
  fim: string | null
  substituida: boolean
  ancora: string
  titulo: string
  horario: string | null
  responsavelId: string | null
  fuso: string
  recorrencia: Recorrencia
}
export interface OcorrenciaAgenda {
  chave: string
  lembreteId: string
  versaoId: string
  data: string
  titulo: string
  horario: string | null
  responsavelId: string | null
  fuso: string
  recorrencia: Recorrencia
}
export interface IntervaloAgenda { de: string; ate: string }
export type GrupoAgenda = 'atrasados' | 'hoje' | 'proximos' | 'futuros'
