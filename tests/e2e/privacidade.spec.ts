import { test, expect, type Page } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../../src/shared/lib/database.types'

interface Credencial { id: string; email: string; password: string }
const caminho = '.qa/privacy-credentials.json'
const credenciais = existsSync(caminho) ? JSON.parse(readFileSync(caminho, 'utf8')) as Credencial[] : []
const ambiente = readFileSync('.env.local', 'utf8')
const url = ambiente.match(/^VITE_SUPABASE_URL=(.+)$/m)?.[1]?.trim() ?? ''
const chave = ambiente.match(/^VITE_SUPABASE_PUBLISHABLE_KEY=(.+)$/m)?.[1]?.trim() ?? ''
async function entrar(page: Page, credencial: Credencial) {
  await page.goto('/entrar')
  await page.getByLabel('E-mail', { exact: true }).fill(credencial.email)
  await page.getByLabel('Senha', { exact: true }).fill(credencial.password)
  await page.getByRole('button', { name: 'Entrar na minha Alcateia' }).click()
  await expect(page.getByRole('heading', { name: /^(Compras|Vamos organizar sua casa\?)$/ })).toBeVisible()
  await page.goto('/privacidade')
  await expect(page.getByRole('button', { name: 'Excluir minha conta', exact: true })).toBeVisible()
}
async function confirmar(page: Page, texto: string, senha: string) {
  await page.getByLabel(`Digite: ${texto}`, { exact: true }).fill(texto)
  await page.getByLabel('Sua senha atual', { exact: true }).fill(senha)
}
test('aviso público acessível pelo login e legível em 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/entrar')
  await page.getByRole('link', { name: 'Privacidade e dados' }).click()
  await expect(page.getByRole('heading', { name: 'Privacidade e dados' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Versão em validação' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Excluir minha conta' })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
test('confirmações, offline, senha, exclusão e limpeza entre abas com Auth real', async ({ page, browser }) => {
  test.skip(credenciais.length !== 5, 'Provisione fixtures novas; este teste exclui duas contas.')
  test.setTimeout(120_000)
  const admin = credenciais[0], membro = credenciais[1]
  if (!admin || !membro) throw new Error('Fixtures ausentes.')
  const cliente = createClient<Database>(url, chave, { auth: { persistSession: false, autoRefreshToken: false } })
  expect((await cliente.auth.signInWithPassword(admin)).error).toBeNull()
  const familia = crypto.randomUUID()
  const criada = await cliente.rpc('criar_alcateia', { nome_informado: 'Privacidade UI', apelido_informado: 'Admin UI', chave_operacao: familia })
  expect(criada.error).toBeNull()
  const dados = criada.data
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) throw new Error('Resposta inválida.')
  const convite = dados.convite
  if (!convite || typeof convite !== 'object' || Array.isArray(convite) || typeof convite.codigo !== 'string') throw new Error('Convite ausente.')
  const clienteMembro = createClient<Database>(url, chave, { auth: { persistSession: false, autoRefreshToken: false } })
  expect((await clienteMembro.auth.signInWithPassword(membro)).error).toBeNull()
  expect((await clienteMembro.rpc('entrar_com_convite', { codigo_informado: convite.codigo, apelido_informado: 'Membro UI', chave_operacao: crypto.randomUUID() })).error).toBeNull()
  await entrar(page, admin)
  await expect(page.getByRole('button', { name: 'Excluir minha conta', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Excluir esta Alcateia', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Cancelar', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Excluir esta Alcateia', exact: true })).toBeFocused()
  const contexto = await browser.newContext({ viewport: { width: 320, height: 720 } })
  const pessoa = await contexto.newPage()
  try {
    await entrar(pessoa, membro)
    const outraAba = await contexto.newPage()
    await outraAba.goto('/compras')
    await expect(outraAba.getByRole('heading', { name: 'Compras', exact: true })).toBeVisible()
    await expect(pessoa.getByRole('button', { name: 'Excluir esta Alcateia' })).toHaveCount(0)
    await pessoa.getByRole('button', { name: 'Excluir minha conta', exact: true }).click()
    await confirmar(pessoa, 'EXCLUIR MINHA CONTA', 'senha-incorreta')
    await pessoa.getByLabel('Digite: EXCLUIR MINHA CONTA', { exact: true }).fill('texto diferente')
    await pessoa.getByRole('button', { name: 'Excluir definitivamente' }).click()
    await expect(pessoa.getByRole('alert')).toContainText('Digite o texto exatamente')
    await pessoa.getByLabel('Digite: EXCLUIR MINHA CONTA', { exact: true }).fill('EXCLUIR MINHA CONTA')
    await pessoa.getByRole('button', { name: 'Excluir definitivamente' }).click()
    await expect(pessoa.getByRole('alert')).toHaveText('A senha não confere. Verifique sua senha atual.')
    await confirmar(pessoa, 'EXCLUIR MINHA CONTA', membro.password)
    await contexto.setOffline(true)
    await pessoa.getByRole('button', { name: 'Excluir definitivamente' }).click()
    await expect(pessoa.getByRole('alert')).toContainText('sem conexão')
    await contexto.setOffline(false)
    let requisicoes = 0
    pessoa.on('request', request => { if (request.url().endsWith('/functions/v1/excluir-dados') && request.method() === 'POST') requisicoes += 1 })
    await pessoa.getByRole('button', { name: 'Excluir definitivamente' }).evaluate(botao => { for (let tentativa = 0; tentativa < 5; tentativa += 1) (botao as HTMLButtonElement).click() })
    await expect(pessoa.getByRole('status')).toContainText('Sua conta foi excluída.')
    expect(requisicoes).toBe(1)
    await expect(outraAba).toHaveURL(/\/entrar$/)
    expect(await pessoa.evaluate(() => localStorage.getItem('alcateia-auth'))).toBeNull()
    expect(await pessoa.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  } finally { await contexto.close() }
  await page.getByRole('button', { name: 'Excluir esta Alcateia', exact: true }).click()
  await confirmar(page, 'Privacidade UI', admin.password)
  await page.getByRole('button', { name: 'Excluir definitivamente' }).click()
  await expect(page.getByRole('status')).toContainText('A Alcateia foi excluída.')
  await expect(page.getByRole('button', { name: 'Excluir esta Alcateia', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Excluir minha conta', exact: true }).click()
  await confirmar(page, 'EXCLUIR MINHA CONTA', admin.password)
  await page.getByRole('button', { name: 'Excluir definitivamente' }).click()
  await expect(page.getByRole('status')).toContainText('Sua conta foi excluída.')
})

test('resposta atrasada da conta excluída não encerra uma nova sessão', async ({ page }) => {
  test.skip(credenciais.length !== 5, 'Requer fixtures descartáveis novas nos índices 2 e 3.')
  const antiga = credenciais[2], nova = credenciais[3]
  if (!antiga || !nova) throw new Error('Fixtures ausentes.')
  await entrar(page, antiga)
  let liberar: () => void = () => { throw new Error('Resposta ainda não retida.') }
  let servidorConcluiu: () => void = () => { throw new Error('Espera não criada.') }
  const esperaServidor = new Promise<void>(resolve => { servidorConcluiu = resolve })
  const esperaCliente = new Promise<void>(resolve => { liberar = resolve })
  await page.route('**/functions/v1/excluir-dados', async rota => {
    const resposta = await rota.fetch()
    servidorConcluiu()
    await esperaCliente
    await rota.fulfill({ response: resposta })
  })
  await page.getByRole('button', { name: 'Excluir minha conta', exact: true }).click()
  await confirmar(page, 'EXCLUIR MINHA CONTA', antiga.password)
  await page.getByRole('button', { name: 'Excluir definitivamente' }).click()
  await esperaServidor
  const outra = await page.context().newPage()
  await outra.goto('/comecar')
  await outra.getByRole('button', { name: 'Sair da conta' }).click()
  await expect(outra).toHaveURL(/\/entrar$/)
  await entrar(outra, nova)
  const respostaRecebida = page.waitForResponse(resposta => resposta.url().endsWith('/functions/v1/excluir-dados'))
  liberar()
  await respostaRecebida
  await expect.poll(async () => outra.evaluate(() => {
    const salvo = localStorage.getItem('alcateia-auth')
    const sessao: unknown = salvo ? JSON.parse(salvo) : null
    if (!sessao || typeof sessao !== 'object' || !('user' in sessao)) return null
    const usuario = sessao.user
    return usuario && typeof usuario === 'object' && 'id' in usuario ? usuario.id : null
  })).toBe(nova.id)
  await expect(page.getByRole('button', { name: 'Excluir minha conta', exact: true })).toBeVisible()
  await expect(page.getByText('Sua conta foi excluída.', { exact: true })).toHaveCount(0)
  await outra.close()
})
