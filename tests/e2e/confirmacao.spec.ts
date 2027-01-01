import { expect, test } from '@playwright/test'

test.use({ serviceWorkers: 'block' })
for (const convite of [false, true]) {
  test('confirmação e reenvio ' + (convite ? 'com convite' : 'normal'), async ({ page, context }) => {
    const retornos: string[] = []
    const email = 'teste@example.invalid'
    await context.route('**/auth/v1/**', async rota => {
      const url = new URL(rota.request().url())
      retornos.push(url.searchParams.get('redirect_to') ?? '')
      await rota.fulfill({ json: { id: 'pessoa-teste', email } })
    })
    if (convite) {
      await page.goto('/convite#codigo=ALC-ABCDE-23456')
      await page.getByText('Comece aqui').click()
    } else await page.goto('/cadastro')
    await page.getByLabel('Como podemos').fill('Pessoa')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha').fill('senha-de-teste')
    await page.getByText('Criar minha conta').click()
    await expect(page.getByRole('heading', { name: 'Confira seu e-mail' })).toBeVisible()
    await expect(page.getByText(email)).toBeVisible()
    await page.getByText('Reenviar e-mail').click()
    await expect(page.getByText(/Reenvio solicitado/)).toBeVisible()
    const destino = new URL(page.url()).origin + (convite ? '/convite' : '/entrar')
    expect(retornos).toEqual([destino, destino])
    const outraAba = await context.newPage()
    await outraAba.goto(destino)
    const salvo = await outraAba.evaluate(() => localStorage.getItem('alcateia-convite'))
    if (convite) expect(JSON.parse(salvo ?? '{}')).toMatchObject({ codigo: 'ALC-ABCDE-23456', usuario: 'pessoa-teste' })
    else expect(salvo).toBeNull()
    await context.route('**/rest/v1/membros_alcateia*', rota => rota.fulfill({ body: 'null', contentType: 'application/json' }))
    await context.route('**/auth/v1/token*', rota => rota.fulfill({ json: {
      access_token: 'sessao-sintetica', refresh_token: 'renovacao-sintetica', expires_in: 3600,
      user: { id: 'pessoa-teste', email, user_metadata: { apelido: 'Pessoa' } },
    } }))
    await outraAba.goto(destino + '?code=retorno-sintetico')
    if (convite) await expect(outraAba.getByLabel('Código de convite')).toHaveValue('ALC-ABCDE-23456')
    else await expect(outraAba.getByLabel('Nome da Alcateia')).toBeVisible()
  })
}
