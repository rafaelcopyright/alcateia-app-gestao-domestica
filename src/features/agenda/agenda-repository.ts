import { obterSupabase } from '../../shared/lib/supabase'
import type { Database } from '../../shared/lib/database.types'

export type Lembrete = Database['public']['Tables']['lembretes']['Row']
export type VersaoLembrete = Database['public']['Tables']['versoes_lembrete']['Row']
export type ConclusaoLembrete = Database['public']['Tables']['conclusoes_lembrete']['Row']
export interface DadosAgenda { lembretes: Lembrete[]; versoes: VersaoLembrete[]; conclusoes: ConclusaoLembrete[] }
const TAMANHO_PAGINA = 1000

async function todasAsPaginas<Registro>(buscar: (inicio: number, fim: number) => PromiseLike<{ data: Registro[] | null; error: unknown }>): Promise<Registro[]> {
  const registros: Registro[] = []
  for (let inicio = 0; ; inicio += TAMANHO_PAGINA) {
    const { data, error } = await buscar(inicio, inicio + TAMANHO_PAGINA - 1)
    if (error) throw error
    if (!data) throw new Error('resposta_invalida')
    registros.push(...data)
    if (data.length < TAMANHO_PAGINA) return registros
  }
}

export async function buscarAgenda(familia: string, sinal: AbortSignal): Promise<DadosAgenda> {
  const cliente = obterSupabase()
  const [lembretes, versoes, conclusoes] = await Promise.all([
    todasAsPaginas((inicio, fim) => cliente.from('lembretes').select('*').eq('alcateia_id', familia).order('id').range(inicio, fim).abortSignal(sinal)),
    todasAsPaginas((inicio, fim) => cliente.from('versoes_lembrete').select('*').eq('alcateia_id', familia).order('id').range(inicio, fim).abortSignal(sinal)),
    todasAsPaginas((inicio, fim) => cliente.from('conclusoes_lembrete').select('*').eq('alcateia_id', familia).order('id').range(inicio, fim).abortSignal(sinal)),
  ])
  return { lembretes, versoes, conclusoes }
}
