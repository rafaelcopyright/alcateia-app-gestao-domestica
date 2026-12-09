import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { setTimeout as aguardar } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { createClient } from '@supabase/supabase-js'

const ambiente = readFileSync('.env.local', 'utf8')
const url = ambiente.match(/^VITE_SUPABASE_URL=(.+)$/m)?.[1]?.trim()
const chave = ambiente.match(/^VITE_SUPABASE_PUBLISHABLE_KEY=(.+)$/m)?.[1]?.trim()
const contas = JSON.parse(readFileSync('.qa/credentials.json', 'utf8'))
assert.ok(url && chave)
const clientes = [0, 2].map(() => createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } }))
const [clienteA] = clientes
const itemId = randomUUID()
const eventosA = []
const eventosB = []
const prontos = new Set()

async function esperar(condicao, limite = 10_000) {
  const inicio = Date.now()
  while (!condicao()) {
    if (Date.now() - inicio > limite) throw new Error('Tempo excedido na validação Realtime.')
    await aguardar(100)
  }
}

try {
  for (const [posicao, indice] of [0, 2].entries()) {
    const { error } = await clientes[posicao].auth.signInWithPassword({ email: contas[indice].email, password: contas[indice].password })
    assert.equal(error, null)
  }
  const { data: familia, error } = await clienteA.from('alcateias').select('id').single()
  assert.equal(error, null)
  const { data: lista, error: erroLista } = await clienteA.from('listas_compras').select('id').eq('principal', true).is('deleted_at', null).single()
  assert.equal(erroLista, null)
  for (const [indice, cliente] of clientes.entries()) {
    cliente.channel(`teste-purga-${itemId}-${indice}`).on('postgres_changes', { event: '*', schema: 'public', table: 'itens_compra', filter: `alcateia_id=eq.${familia.id}` }, (evento) => {
      const id = evento.new?.id ?? evento.old?.id
      if (id === itemId) (indice === 0 ? eventosA : eventosB).push(evento.eventType)
    }).subscribe((estado) => { if (estado === 'SUBSCRIBED') prontos.add(indice) })
  }
  await esperar(() => prontos.size === 2)
  const inclusao = await clienteA.rpc('adicionar_item', { familia: familia.id, lista: lista.id, item: itemId, nome_informado: 'Fixture purga realtime', quantidade_informada: 1, categoria_informada: 'outros' })
  assert.equal(inclusao.error, null)
  await esperar(() => eventosA.includes('INSERT'))
  const exclusao = await clienteA.rpc('excluir_item', { familia: familia.id, lista: lista.id, item: itemId, versao_esperada: 1 })
  assert.equal(exclusao.error, null)
  await esperar(() => eventosA.includes('UPDATE'))
  assert.deepEqual(eventosB, [])
  writeFileSync('.qa/purge-probe.json', JSON.stringify({ itemId, familiaId: familia.id }))
  process.stdout.write('Tombstone recebido em A, ausente em B. Aguardando purga controlada da fixture.\n')
  await esperar(() => existsSync('.qa/purge-confirmed.json') && JSON.parse(readFileSync('.qa/purge-confirmed.json', 'utf8')).itemId === itemId, 45_000)
  await aguardar(1500)
  assert.deepEqual(eventosA, ['INSERT', 'UPDATE'])
  assert.deepEqual(eventosB, [])
  process.stdout.write('APROVADO: INSERT/UPDATE apenas A; DELETE físico ausente em ambas as sessões.\n')
} finally {
  for (const cliente of clientes) {
    for (const canal of cliente.getChannels()) await cliente.removeChannel(canal)
    assert.equal(cliente.getChannels().length, 0)
    await cliente.auth.signOut()
    await cliente.realtime.disconnect()
  }
}
