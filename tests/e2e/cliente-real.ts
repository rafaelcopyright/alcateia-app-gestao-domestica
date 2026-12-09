import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../../src/shared/lib/database.types'
import { credencialDeTeste } from './fixtures'

export async function clienteReal(indice: number) {
  const ambiente = readFileSync('.env.local', 'utf8')
  const url = ambiente.match(/^VITE_SUPABASE_URL=(.+)$/m)?.[1]?.trim()
  const chave = ambiente.match(/^VITE_SUPABASE_PUBLISHABLE_KEY=(.+)$/m)?.[1]?.trim()
  if (!url || !chave) throw new Error('Ambiente real de teste não configurado.')
  const cliente = createClient<Database>(url, chave, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await cliente.auth.signInWithPassword(credencialDeTeste(indice))
  if (error || !data.user) throw new Error('Falha ao entrar com fixture de teste.')
  return { cliente, usuarioId: data.user.id }
}
