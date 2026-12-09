import { test, expect } from '@playwright/test'
import { entrarComo } from './fixtures'

test('criar família e entrar por convite sem duplicar envio', async ({ page, browser }) => {
  await entrarComo(page, 3)
  await expect(page.getByRole('heading', { name: 'Vamos organizar sua casa?' })).toBeVisible()
  await page.getByLabel('Nome da Alcateia').fill('Casa Onboarding QA')
  await page.locator('form').evaluate((formulario: HTMLFormElement) => {
    for (let indice = 0; indice < 10; indice += 1) formulario.requestSubmit()
  })
  await expect(page.getByRole('heading', { name: 'Sua Alcateia está pronta.' })).toBeVisible()
  const codigo = await page.locator('.invite-code').textContent()
  expect(codigo).toMatch(/^ALC-[A-Z2-9]{5}-[A-Z2-9]{5}$/)
  await page.getByRole('link', { name: 'Ir para minha Alcateia' }).click()
  await expect(page.getByRole('heading', { name: 'Nossa Alcateia' })).toBeVisible()
  const outroContexto = await browser.newContext()
  const convidado = await outroContexto.newPage()
  await entrarComo(convidado, 1, 'http://127.0.0.1:4173/convite')
  await expect(convidado.getByRole('button', { name: 'Tenho um convite' })).toHaveAttribute('aria-pressed', 'true')
  await convidado.getByLabel('Código de convite').fill('ALC-INVALIDO-AAAAA')
  await convidado.getByRole('button', { name: 'Entrar com convite', exact: true }).click()
  await expect(convidado.getByRole('alert')).toContainText('Este convite não está disponível')
  await convidado.getByLabel('Código de convite').fill(codigo ?? '')
  await convidado.getByRole('button', { name: 'Entrar com convite', exact: true }).click()
  await expect(convidado.getByRole('heading', { name: 'Nossa Alcateia' })).toBeVisible()
  await expect(convidado.getByText('Lia QA (você)', { exact: true })).toBeVisible()
  await expect(convidado.locator('.member-list li')).toHaveCount(2)
  await outroContexto.close()
})
