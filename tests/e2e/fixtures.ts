import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

export function credencialDeTeste(indice: number): { email: string; password: string } {
  const conteudo: unknown = JSON.parse(readFileSync('.qa/credentials.json', 'utf8'))
  if (!Array.isArray(conteudo)) throw new Error('Provisione contas sintéticas antes de executar E2E.')
  const conta: unknown = conteudo[indice]
  if (typeof conta !== 'object' || conta === null || !('email' in conta) || !('password' in conta) || typeof conta.email !== 'string' || typeof conta.password !== 'string') throw new Error('Credencial de teste inválida.')
  return { email: conta.email, password: conta.password }
}

export async function entrarComo(page: Page, indice: number, caminho = '/entrar', destino: string | null = '/alcateia') {
  const conta = credencialDeTeste(indice)
  await page.goto(caminho)
  await page.getByLabel('E-mail', { exact: true }).fill(conta.email)
  await page.getByLabel('Senha', { exact: true }).fill(conta.password)
  await page.getByRole('button', { name: 'Entrar na minha Alcateia' }).click()
  await page.getByRole('heading', { name: /^(Compras|Vamos organizar sua casa\?)$/ }).waitFor({ state: 'visible' })
  if (destino && !caminho.endsWith('/convite')) await page.goto(new URL(destino, page.url()).href)
}
