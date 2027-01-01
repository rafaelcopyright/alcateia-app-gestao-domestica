import { test, expect } from '@playwright/test'

test.use({ serviceWorkers: 'block' })
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('alcateia-auth', JSON.stringify({
    access_token: 'teste', refresh_token: 'teste', expires_at: Date.now() / 1000 + 3600,
    user: { id: 'teste', user_metadata: { apelido: 'Pessoa' } },
  })))
  await page.route('**/rest/v1/**', rota => rota.fulfill({ body: 'null', contentType: 'application/json' }))
})

for (const valido of [true, false]) {
  test('código como nome com disponibilidade ' + String(valido), async ({ page }) => {
    let criacoes = 0
    await page.route('**/rpc/criar_alcateia', rota => {
      criacoes++
      return rota.fulfill({ json: { ok: false, erro: 'entrada_invalida' } })
    })
    await page.route('**/rpc/validar_convite', rota => rota.fulfill({ json: { ok: true, disponivel: valido } }))
    await page.goto('/comecar')
    await page.getByLabel('Nome da Alcateia').fill('ALC-ABCDE-23456')
    await page.getByRole('button', { name: 'Criar Alcateia' }).click()
    await expect(page.getByRole('button', { name: valido ? 'Entrar na alcateia' : 'Usar como nome' })).toBeVisible()
    expect(criacoes).toBe(0)
    if (valido) await expect(page.getByLabel('Código de convite')).toHaveValue('ALC-ABCDE-23456')
    else {
      await page.getByText('Usar como nome').click()
      await expect.poll(() => criacoes).toBe(1)
    }
  })
}
