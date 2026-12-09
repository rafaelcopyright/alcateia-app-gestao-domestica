import { obterSupabase } from '../../shared/lib/supabase'
import type { Database } from '../../shared/lib/database.types'

export type Alcateia = Database['public']['Tables']['alcateias']['Row']
export type Membro = Database['public']['Tables']['membros_alcateia']['Row']
export interface ContextoAlcateia { alcateia: Alcateia; vinculo: Membro; membros: Membro[] }

export async function buscarAlcateia(usuarioId: string, sinal: AbortSignal): Promise<ContextoAlcateia | null> {
  const cliente = obterSupabase()
  const { data: vinculo, error } = await cliente.from('membros_alcateia').select('*').eq('usuario_id', usuarioId).is('removido_at', null).abortSignal(sinal).maybeSingle()
  if (error) throw error
  if (!vinculo) return null
  const [familia, membros] = await Promise.all([
    cliente.from('alcateias').select('*').eq('id', vinculo.alcateia_id).abortSignal(sinal).maybeSingle(),
    cliente.from('membros_alcateia').select('*').eq('alcateia_id', vinculo.alcateia_id).order('created_at').abortSignal(sinal),
  ])
  if (familia.error) throw familia.error
  if (membros.error) throw membros.error
  if (!familia.data) return null
  return { alcateia: familia.data, vinculo, membros: membros.data }
}
