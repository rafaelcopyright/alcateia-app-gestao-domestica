import { test, expect } from '@playwright/test'
import { entrarComo } from './fixtures'

test('administrador configura casa, protege último admin e revoga convite', async ({ page }) => {
  await entrarComo(page, 0)
  await page.getByRole('button', { name: 'Sair da Alcateia', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Cancelar', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Confirmar', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('pelo menos um administrador')
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Sair da Alcateia', exact: true })).toBeFocused()
  await page.getByRole('button', { name: 'Editar configurações' }).click()
  for (const fuso of ['Fuso/Invalido', 'Factory', 'posix/America/Sao_Paulo']) {
    await page.getByLabel('Fuso horário').fill(fuso)
    await page.getByRole('button', { name: 'Salvar configurações' }).click()
    await expect(page.getByRole('alert')).toContainText('fuso deve ser válido')
  }
  await page.getByLabel('Fuso horário').fill('America/Sao_Paulo')
  await page.getByRole('button', { name: 'Salvar configurações' }).click()
  await expect(page.getByRole('button', { name: 'Editar configurações' })).toBeVisible()
  await page.getByRole('button', { name: 'Gerar novo convite' }).click()
  await expect(page.locator('.invite-code')).toHaveText(/^ALC-/)
  await page.getByRole('button', { name: 'Revogar convite', exact: true }).click()
  await page.getByRole('button', { name: 'Revogar código' }).click()
  await expect(page.getByRole('status')).toContainText('Convite revogado')
  await expect(page.locator('.invite-code')).toHaveCount(0)
})

test('edição concorrente informa conflito sem sobrescrever', async ({ page, context }) => {
  await entrarComo(page, 0)
  await page.getByRole('button', { name: 'Editar configurações' }).click()
  const outraAba = await context.newPage()
  await outraAba.goto('/alcateia')
  await outraAba.getByRole('button', { name: 'Editar configurações' }).click()
  await outraAba.getByRole('button', { name: 'Salvar configurações' }).click()
  await expect(outraAba.getByRole('button', { name: 'Editar configurações' })).toBeVisible()
  await page.getByRole('button', { name: 'Salvar configurações' }).click()
  await expect(page.getByRole('alert')).toContainText('Outra pessoa alterou')
  await page.getByRole('button', { name: 'Fechar edição' }).click()
  await outraAba.close()
})
