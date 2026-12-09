import { test, expect } from '@playwright/test'
import { entrarComo } from './fixtures'

test('login abre compras como entrada da casa', async ({ page }) => {
  await entrarComo(page, 0, '/entrar', null)
  await expect(page.getByRole('heading', { name: 'Compras', exact: true })).toBeVisible()
  await expect(page).toHaveURL(/\/compras$/)
})

test('sessão real e estrutura responsiva da família', async ({ page }) => {
  await entrarComo(page, 0)
  await expect(page.getByRole('heading', { name: 'Nossa Alcateia' })).toBeVisible()
  await expect(page.getByText('Rafa QA (você)', { exact: true })).toBeVisible()
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible()
  }
  await page.screenshot({ path: 'docs/verificacoes/shell-desktop.png' })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.screenshot({ path: 'docs/verificacoes/shell-mobile.png' })
  await page.getByRole('button', { name: 'Sair da conta' }).click()
  await expect(page.getByRole('button', { name: 'Entrar na minha Alcateia' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('alcateia-auth'))).toBeNull()
})
