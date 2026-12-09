import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL
const chave: string | undefined = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const ambienteConfigurado = Boolean(url && chave)
export const CHAVE_SESSAO = 'alcateia-auth'

const cliente = url && chave ? createClient<Database>(url, chave, {
  auth: { storageKey: CHAVE_SESSAO, flowType: 'pkce', persistSession: true, autoRefreshToken: true },
}) : null

export function obterSupabase() {
  if (!cliente) throw new Error('servico_indisponivel')
  return cliente
}
