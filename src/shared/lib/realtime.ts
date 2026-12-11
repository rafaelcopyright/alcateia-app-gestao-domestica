import { criarIdentificador } from './identificadores'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

export type EstadoCanal = 'SUBSCRIBED' | 'TIMED_OUT' | 'CLOSED' | 'CHANNEL_ERROR'

export function assinarAlcateia(cliente: SupabaseClient<Database>, usuarioId: string, familiaId: string, aoAlterar: () => void, aoMudarEstado: (estado: EstadoCanal) => void) {
  const canal = cliente.channel(`alcateia:${usuarioId}:${familiaId}:${criarIdentificador()}`, { config: { postgres_changes_options: { wait: true } } })
  const tabelas = ['alcateias', 'membros_alcateia', 'listas_compras', 'itens_compra', 'lembretes', 'versoes_lembrete', 'conclusoes_lembrete', 'transacoes', 'orcamentos_mensais'] as const
  for (const tabela of tabelas) {
    const filtro = `${tabela === 'alcateias' ? 'id' : 'alcateia_id'}=eq.${familiaId}`
    for (const evento of ['INSERT', 'UPDATE'] as const) canal.on('postgres_changes', { event: evento, schema: 'public', table: tabela, filter: filtro }, aoAlterar)
  }
  canal.subscribe(aoMudarEstado)
  return () => cliente.removeChannel(canal)
}
