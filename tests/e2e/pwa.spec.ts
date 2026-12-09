import { test, expect, chromium } from '@playwright/test'
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { entrarComo } from './fixtures'

test('PWA instala recursos públicos, isola cache e sessões, e abre fallback offline', async ({ page, context }) => {
  test.setTimeout(90_000)
  await entrarComo(page, 0, '/entrar', '/financas')
  await expect(page.getByRole('heading', { name: 'Finanças', exact: true })).toBeVisible()
  await expect(page.getByRole('definition')).toHaveCount(3)
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  const manifesto = await page.evaluate(async () => (await fetch('/manifest.webmanifest')).json())
  expect(manifesto).toMatchObject({ name: 'Alcateia — Gestão Doméstica', display: 'standalone', start_url: '/compras', lang: 'pt-BR' })
  expect(manifesto.icons).toHaveLength(2)
  const devtools = await context.newCDPSession(page)
  expect((await devtools.send('Page.getInstallabilityErrors')).installabilityErrors.filter((erro) => erro.errorId !== 'in-incognito')).toEqual([])
  await devtools.detach()
  const urls = await page.evaluate(async () => {
    const resultados: string[] = []
    for (const nome of await caches.keys()) for (const pedido of await (await caches.open(nome)).keys()) resultados.push(pedido.url)
    return resultados
  })
  expect(urls.some((url) => url.includes('/offline.html'))).toBe(true)
  expect(urls.some((endereco) => { const url = new URL(endereco); return url.hostname.endsWith('.supabase.co') || /^\/(rest|auth)\/v1/.test(url.pathname) || url.searchParams.has('access_token') })).toBe(false)
  await context.setOffline(true)
  await expect(page.getByText('Sem conexão. Os dados podem estar desatualizados.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Próximo mês' }).click()
  await expect(page.getByRole('heading', { name: 'Sem conexão para carregar' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Você está sem conexão' })).toBeVisible()
  await expect(page.getByText('Casa do Ipê', { exact: true })).toHaveCount(0)
  await page.screenshot({ path: 'docs/verificacoes/pwa-offline.png' })
  await context.setOffline(false)
  await page.getByRole('link', { name: 'Tentar novamente' }).click()
  await expect(page.getByRole('heading', { name: 'Compras', exact: true })).toBeVisible()
  const outra = await context.newPage()
  await outra.goto('/financas')
  await expect(outra.getByRole('heading', { name: 'Finanças', exact: true })).toBeVisible()
  // Semeia um resíduo sintético para verificar a limpeza de caches legados.
  await page.evaluate(async () => { const cache = await caches.open('alcateia-legacy-probe'); await cache.put('/api/dados-antigos', new Response('fixture-privada')) })
  await page.getByRole('button', { name: 'Sair da conta' }).click()
  await expect(page.getByRole('heading', { name: 'Bom ter você por aqui.' })).toBeVisible()
  await expect(outra.getByRole('heading', { name: 'Bom ter você por aqui.' })).toBeVisible()
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).includes('alcateia-legacy-probe'))).toBe(false)
  await entrarComo(page, 2, '/entrar', '/financas')
  await expect(page.getByText('Casa do Ipê', { exact: true })).toHaveCount(0)
  await expect(outra.getByText('Casa do Ipê', { exact: true })).toHaveCount(0)
  await outra.close()
})

test('nova versão aguarda formulário e outras abas antes de ativar', async ({ page, context }) => {
  test.setTimeout(60_000)
  await page.goto('/entrar')
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true)
  const original = await readFile('dist/sw.js', 'utf8')
  try {
    await writeFile('dist/sw.js', original + '\n// Verificação de atualização ' + Date.now())
    await page.evaluate(async () => { await (await navigator.serviceWorker.ready).update() })
    await expect(page.getByRole('button', { name: 'Atualizar agora' })).toBeVisible()
    await page.getByLabel('E-mail', { exact: true }).fill('fixture-nao-enviada@example.test')
    await page.getByRole('button', { name: 'Atualizar agora' }).click()
    await expect(page.getByText('Conclua ou cancele o formulário', { exact: false })).toBeVisible()
    await expect(page.getByLabel('E-mail', { exact: true })).toHaveValue('fixture-nao-enviada@example.test')
    await page.getByLabel('E-mail', { exact: true }).fill('')
    const outra = await context.newPage()
    await outra.goto('/entrar')
    await page.getByRole('button', { name: 'Atualizar agora' }).click()
    await expect(page.getByText('Feche as outras abas do Alcateia', { exact: false })).toBeVisible()
    await outra.close()
    const documentoAnterior = await page.evaluate(() => performance.timeOrigin)
    await Promise.all([page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()), page.getByRole('button', { name: 'Atualizar agora' }).click()])
    await page.waitForLoadState('domcontentloaded')
    expect(await page.evaluate(() => performance.timeOrigin)).toBeGreaterThan(documentoAnterior)
    await expect(page.getByRole('button', { name: 'Atualizar agora' })).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Bom ter você por aqui.' })).toBeVisible()
  } finally { await writeFile('dist/sw.js', original) }
})

test('Chrome com perfil persistente não aponta erros de instalabilidade', async () => {
  const raiz = resolve('.qa') + sep
  const perfil = await mkdtemp(resolve('.qa/pwa-profile-'))
  if (!resolve(perfil).startsWith(raiz)) throw new Error('Perfil fora do diretório de teste.')
  const contexto = await chromium.launchPersistentContext(perfil, { channel: 'chrome', headless: true })
  try {
    const pagina = await contexto.newPage()
    await pagina.goto('http://127.0.0.1:4173/entrar')
    await pagina.evaluate(async () => { await navigator.serviceWorker.ready })
    const devtools = await contexto.newCDPSession(pagina)
    expect((await devtools.send('Page.getInstallabilityErrors')).installabilityErrors).toEqual([])
    await devtools.detach()
  } finally { await contexto.close(); await rm(perfil, { recursive: true, force: true }) }
})
