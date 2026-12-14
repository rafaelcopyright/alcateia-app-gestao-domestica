import { test, expect } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { clienteReal } from './cliente-real'
import { entrarComo } from './fixtures'

test('duas pessoas compram, limpeza preserva alteração e 50 eventos chegam à interface', async ({ page, browser }) => {
  test.setTimeout(120_000)
  const admin = await clienteReal(0)
  const membro = await clienteReal(1)
  const { data: familia } = await admin.cliente.from('alcateias').select('id').single()
  if (!familia) throw new Error('Fixture familiar ausente.')
  const emissao = await admin.cliente.rpc('gerar_convite', { familia: familia.id })
  const resposta = emissao.data
  if (!resposta || typeof resposta !== 'object' || Array.isArray(resposta)) throw new Error('Convite ausente.')
  const convite = resposta.convite
  if (!convite || typeof convite !== 'object' || Array.isArray(convite) || typeof convite.codigo !== 'string') throw new Error('Código ausente.')
  const entrada = await membro.cliente.rpc('entrar_com_convite', { codigo_informado: convite.codigo, apelido_informado: 'Lia QA', chave_operacao: crypto.randomUUID() })
  expect(entrada.data).toMatchObject({ ok: true })
  const contexto = await browser.newContext()
  const outra = await contexto.newPage()
  const nomeLista = `Modo QA ${Date.now()}`
  try {
    await entrarComo(page, 0)
    await page.getByRole('link', { name: 'Compras', exact: true }).click()
    await page.getByRole('button', { name: 'Nova lista', exact: true }).click()
    await page.getByLabel('Nome da lista', { exact: true }).fill(nomeLista)
    await page.getByRole('button', { name: 'Salvar lista' }).click()
    await page.getByRole('button', { name: 'Fixar como principal' }).click()
    await expect(page.getByText('Lista principal', { exact: true })).toBeVisible()
    for (const [indice, nome] of ['Café', 'Leite', 'Banana'].entries()) {
      await page.getByLabel('Novo item', { exact: true }).fill(nome)
      await page.getByLabel('Novo item', { exact: true }).press('Enter')
      await expect(page.locator('.shopping-item')).toHaveCount(indice + 1)
      await expect(page.getByRole('button', { name: 'Adicionar item', exact: true })).toBeEnabled()
    }
    await entrarComo(outra, 1, 'http://127.0.0.1:4173/entrar')
    await outra.getByRole('link', { name: 'Compras', exact: true }).click()
    await expect(outra.locator('.shopping-item')).toHaveCount(3)
    await page.getByRole('button', { name: 'Iniciar Modo Compras' }).click()
    await outra.getByRole('button', { name: 'Iniciar Modo Compras' }).click()
    await expect(page.getByLabel('Novo item', { exact: true })).toBeHidden()
    await page.getByRole('checkbox', { name: 'Café', exact: true }).click()
    await expect(page.getByRole('checkbox', { name: 'Café', exact: true })).toBeFocused()
    await expect(outra.getByRole('checkbox', { name: 'Café', exact: true })).toBeChecked()
    await expect(outra.locator('.shopping-item').filter({ hasText: 'Café' })).toContainText('Marcado por Rafa QA')
    await outra.getByRole('checkbox', { name: 'Leite', exact: true }).click()
    await expect(page.getByRole('checkbox', { name: 'Leite', exact: true })).toBeChecked()
    await expect(page.locator('.shopping-item').first()).toContainText('Banana')
    await page.getByRole('button', { name: 'Limpar itens comprados' }).click()
    await outra.getByRole('checkbox', { name: 'Café', exact: true }).click()
    await expect(page.locator('.purchase-check[aria-label="Café"]')).toHaveAttribute('aria-checked', 'false')
    await page.getByRole('button', { name: 'Limpar comprados', exact: true }).click()
    await expect(page.locator('.shopping-item')).toHaveCount(2)
    await expect(page.getByRole('status').filter({ hasText: '1 item removido.' })).toContainText('1 foi preservado porque mudou.')
    await page.getByRole('button', { name: 'Desfazer limpeza' }).click()
    await expect(page.locator('.shopping-item')).toHaveCount(3)
    for (const nome of ['Café', 'Banana']) {
      await page.getByRole('checkbox', { name: nome, exact: true }).click()
      await expect(page.getByRole('checkbox', { name: nome, exact: true })).toHaveAttribute('aria-disabled', 'false')
    }
    await expect(page.getByRole('status').filter({ hasText: 'Tudo no carrinho' })).toBeVisible()
    await page.setViewportSize({ width: 375, height: 812 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const duracao = await page.locator('.purchased strong').first().evaluate((elemento) => parseFloat(getComputedStyle(elemento).animationDuration))
    expect(duracao).toBeLessThanOrEqual(0.001)
    await page.screenshot({ path: 'docs/verificacoes/modo-compras-mobile.png' })
    const idItem = await outra.locator('.shopping-item').filter({ hasText: 'Café' }).getAttribute('data-item-id')
    if (!idItem) throw new Error('Item real ausente.')
    const { data: itemInicial } = await admin.cliente.from('itens_compra').select('*').eq('id', idItem).single()
    if (!itemInicial) throw new Error('Item persistido ausente.')
    let versao = itemInicial.version
    const amostras: number[] = []
    for (let indice = 0; indice < 50; indice += 1) {
      const salvo = await admin.cliente.rpc('marcar_item', { familia: familia.id, lista: itemInicial.lista_id, item: idItem, versao_esperada: versao, comprado_informado: indice % 2 !== 0 })
      if (salvo.error) throw salvo.error
      versao = salvo.data.version
      const confirmado = performance.now()
      await outra.waitForFunction(({ id, version }) => document.querySelector(`[data-item-id="${id}"]`)?.getAttribute('data-version') === String(version), { id: idItem, version: versao }, { polling: 'raf', timeout: 4000 })
      amostras.push(performance.now() - confirmado)
    }
    const ordenadas = [...amostras].sort((primeiro, segundo) => primeiro - segundo)
    const p95 = ordenadas[Math.ceil(ordenadas.length * 0.95) - 1]
    writeFileSync('docs/verificacoes/latencia-compras.json', JSON.stringify({ data: '2026-12-09', navegador: await browser.version(), ambiente: 'Windows, Chrome headless, localhost4173, Supabase sa-east-1, sem throttling', sessoes: 2, operacoes: 50, medida: 'RPC confirmada no cliente escritor até versão renderizada no leitor', p95Ms: p95, amostrasMs: amostras }, null, 2))
    expect(p95).toBeLessThan(1000)
  } finally {
    const { data: lista } = await admin.cliente.from('listas_compras').select('*').eq('nome', nomeLista).is('deleted_at', null).maybeSingle()
    if (lista) expect((await admin.cliente.rpc('excluir_lista', { familia: familia.id, lista: lista.id, versao_esperada: lista.version })).error).toBeNull()
    const { data: vinculo } = await membro.cliente.from('membros_alcateia').select('*').eq('usuario_id', membro.usuarioId).is('removido_at', null).maybeSingle()
    if (vinculo) expect((await membro.cliente.rpc('remover_membro', { familia: familia.id, membro_id: vinculo.id, versao_esperada: vinculo.version })).error).toBeNull()
    await contexto.close()
    await admin.cliente.auth.signOut({ scope: 'local' })
    await membro.cliente.auth.signOut({ scope: 'local' })
  }
})
