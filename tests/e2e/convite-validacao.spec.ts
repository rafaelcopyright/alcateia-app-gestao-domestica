import { test, expect } from '@playwright/test'

test.use({ serviceWorkers: 'block', viewport: { width: 360, height: 780 } })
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

test('revisar, cancelar e confirmar troca de casa vazia', async ({ page }) => {
  const membro = { id: 'membro', usuario_id: 'teste', papel: 'admin', apelido: 'Pessoa', alcateia_id: 'origem' }
  const pedidos: unknown[] = []
  await page.route('**/rest/v1/membros_alcateia*', rota => rota.fulfill({ json: rota.request().url().includes('usuario_id=') ? membro : [membro] }))
  await page.route('**/rest/v1/alcateias*', rota => rota.fulfill({ json: { id: 'origem', nome: 'Origem', fuso_horario: 'America/Sao_Paulo' } }))
  await page.route('**/rpc/validar_convite', rota => rota.fulfill({ json: { ok: true, disponivel: true } }))
  await page.route('**/functions/v1/excluir-dados', rota => {
    pedidos.push(rota.request().postDataJSON())
    return rota.fulfill({ json: { status: 'concluido' } })
  })
  await page.goto('/convite#codigo=ALC-ABCDE-23456')
  await expect(page.getByLabel('Código ou link')).toHaveValue('ALC-ABCDE-23456')
  await page.getByText('Conferir convite').click()
  const dialogo = page.getByRole('dialog')
  await dialogo.getByText('Cancelar').click()
  expect(pedidos).toHaveLength(0)
  await page.getByText('Conferir convite').click()
  await dialogo.getByLabel(/Digite/).fill('Origem')
  await dialogo.getByLabel('Sua senha atual').fill('senha-sintetica')
  await dialogo.getByText('Excluir e entrar').click()
  await expect.poll(() => pedidos.length).toBe(1)
  expect(pedidos[0]).toMatchObject({ tipo: 'troca', familia: 'origem', convite: 'ALC-ABCDE-23456' })
})
