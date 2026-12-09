import { test, expect, type BrowserContext } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { clienteReal } from './cliente-real'
import { entrarComo } from './fixtures'

test('cinco usuários acompanham dez alterações sem perder versões', async ({ browser }) => {
  test.setTimeout(120_000)
  const indices = [0, 1, 4, 5, 6]
  const clientes = await Promise.all(indices.map(clienteReal))
  const admin = clientes[0]
  if (!admin) throw new Error('Admin de teste ausente.')
  const { data: familia } = await admin.cliente.from('alcateias').select('id').single()
  if (!familia) throw new Error('Família de teste ausente.')
  const contextos: BrowserContext[] = []
  const listaId = crypto.randomUUID()
  try {
    for (const membro of clientes.slice(1)) {
      const { data: resposta, error } = await admin.cliente.rpc('gerar_convite', { familia: familia.id })
      expect(error).toBeNull()
      if (!resposta || typeof resposta !== 'object' || Array.isArray(resposta)) throw new Error('Convite ausente.')
      const convite = resposta.convite
      if (!convite || typeof convite !== 'object' || Array.isArray(convite) || typeof convite.codigo !== 'string') throw new Error('Código ausente.')
      const entrada = await membro.cliente.rpc('entrar_com_convite', { codigo_informado: convite.codigo, apelido_informado: 'Pessoa QA', chave_operacao: crypto.randomUUID() })
      expect(entrada.data).toMatchObject({ ok: true })
    }
    expect((await admin.cliente.rpc('criar_lista', { familia: familia.id, lista: listaId, nome_informado: `Cinco QA ${Date.now()}` })).error).toBeNull()
    expect((await admin.cliente.rpc('fixar_lista', { familia: familia.id, lista: listaId, versao_esperada: 1 })).error).toBeNull()
    const itemId = crypto.randomUUID()
    expect((await admin.cliente.rpc('adicionar_item', { familia: familia.id, lista: listaId, item: itemId, nome_informado: 'Item compartilhado' })).error).toBeNull()
    const paginas = await Promise.all(indices.map(async (indice) => {
      const contexto = await browser.newContext()
      contextos.push(contexto)
      const pagina = await contexto.newPage()
      await entrarComo(pagina, indice, 'http://127.0.0.1:4173/entrar')
      await pagina.getByRole('link', { name: 'Compras', exact: true }).click()
      await expect(pagina.getByRole('checkbox', { name: 'Item compartilhado' })).toBeVisible()
      await expect(pagina.getByText('Conectando atualizações em tempo real…', { exact: true })).toHaveCount(0)
      return pagina
    }))
    const amostras: number[] = []
    let versao = 1
    for (let indice = 0; indice < 10; indice += 1) {
      const escritor = clientes[indice % clientes.length]
      if (!escritor) throw new Error('Escritor ausente.')
      const salvo = await escritor.cliente.rpc('marcar_item', { familia: familia.id, lista: listaId, item: itemId, versao_esperada: versao, comprado_informado: indice % 2 === 0 })
      if (salvo.error) throw salvo.error
      versao = salvo.data.version
      const confirmado = performance.now()
      await Promise.all(paginas.map(async (pagina) => {
        await pagina.waitForFunction(({ id, version }) => document.querySelector(`[data-item-id="${id}"]`)?.getAttribute('data-version') === String(version), { id: itemId, version: versao }, { polling: 'raf', timeout: 4000 })
        amostras.push(performance.now() - confirmado)
      }))
    }
    const ordenadas = [...amostras].sort((primeiro, segundo) => primeiro - segundo)
    const p95 = ordenadas[Math.ceil(ordenadas.length * .95) - 1]
    writeFileSync('docs/verificacoes/latencia-cinco-usuarios.json', JSON.stringify({ data: '2026-12-09', navegador: await browser.version(), ambiente: 'Windows, cinco contextos Chrome headless, Supabase sa-east-1, sem throttling', usuarios: 5, operacoes: 10, renderizacoes: 50, medida: 'RPC confirmada no cliente até versão renderizada em cada sessão', p95Ms: p95, amostrasMs: amostras }, null, 2))
    expect(p95).toBeLessThan(1000)
  } finally {
    const { data: lista } = await admin.cliente.from('listas_compras').select('version').eq('id', listaId).is('deleted_at', null).maybeSingle()
    if (lista) expect((await admin.cliente.rpc('excluir_lista', { familia: familia.id, lista: listaId, versao_esperada: lista.version })).error).toBeNull()
    for (const membro of clientes.slice(1)) {
      const { data: vinculo } = await membro.cliente.from('membros_alcateia').select('*').eq('usuario_id', membro.usuarioId).is('removido_at', null).maybeSingle()
      if (vinculo) expect((await membro.cliente.rpc('remover_membro', { familia: familia.id, membro_id: vinculo.id, versao_esperada: vinculo.version })).error).toBeNull()
    }
    await Promise.all(contextos.map((contexto) => contexto.close()))
    await Promise.all(clientes.map(({ cliente }) => cliente.auth.signOut({ scope: 'local' })))
  }
})
