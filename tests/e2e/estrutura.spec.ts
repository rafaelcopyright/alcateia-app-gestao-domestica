import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'

function credencialDeTeste(): { email: string; password: string } {
  const conteudo: unknown = JSON.parse(readFileSync('.qa/credentials.json', 'utf8'))
  if (!Array.isArray(conteudo)) throw new Error('Provisione contas sintéticas antes de executar E2E.')
  const primeira: unknown = conteudo[0]
  if (typeof primeira !== 'object' || primeira === null || !('email' in primeira) || !('password' in primeira) || typeof primeira.email !== 'string' || typeof primeira.password !== 'string') throw new Error('Credencial de teste inválida.')
  return { email: primeira.email, password: primeira.password }
}

test('sessão real e estrutura responsiva da família', async ({ page }) => {
  const conta = credencialDeTeste()
  await page.goto('/entrar')
  await page.getByLabel('E-mail', { exact: true }).fill(conta.email)
  await page.getByLabel('Senha', { exact: true }).fill(conta.password)
  await page.getByRole('button', { name: 'Entrar na minha Alcateia' }).click()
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
