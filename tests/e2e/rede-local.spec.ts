import { test, expect } from '@playwright/test'
import { entrarComo, credencialDeTeste } from './fixtures'

test('cria famílias com acentos e opera compras no HTTP da rede local', async ({ page }) => {
  const endereco = process.env.ALCATEIA_TEST_URL
  test.skip(!endereco, 'Informe ALCATEIA_TEST_URL com o IP HTTP da rede; requer fixture 4 sem família.')
  test.setTimeout(90_000)
  if (!endereco) return
  await entrarComo(page, 3, `${endereco}/entrar`, null)
  expect(await page.evaluate(() => isSecureContext)).toBe(false)
  expect(await page.evaluate(() => typeof crypto.randomUUID)).toBe('undefined')
  for (const nome of ['Alcateia', 'Alça teia']) {
    await page.goto(`${endereco}/comecar`)
    await expect(page.getByRole('heading', { name: 'Vamos organizar sua casa?' })).toBeVisible()
    await page.getByLabel('Nome da Alcateia').fill(nome)
    await page.getByRole('button', { name: 'Criar Alcateia', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Sua Alcateia está pronta.' })).toBeVisible()
    await page.getByRole('link', { name: 'Ir para as compras' }).click()
    await page.getByLabel('Novo item', { exact: true }).fill('Teste HTTP')
    await page.getByLabel('Novo item', { exact: true }).press('Enter')
    await expect(page.locator('.shopping-list li').filter({ hasText: 'Teste HTTP' })).toHaveCount(1)
    await page.reload()
    await expect(page.locator('.shopping-list li').filter({ hasText: 'Teste HTTP' })).toHaveCount(1)
    await page.goto(`${endereco}/privacidade`)
    await page.getByRole('button', { name: 'Excluir esta Alcateia', exact: true }).click()
    await page.getByLabel(`Digite: ${nome}`, { exact: true }).fill(nome)
    await page.getByLabel('Sua senha atual').fill(credencialDeTeste(3).password)
    await page.getByRole('button', { name: 'Excluir definitivamente' }).click()
    await expect(page.getByRole('status')).toContainText('A Alcateia foi excluída.')
  }
})
