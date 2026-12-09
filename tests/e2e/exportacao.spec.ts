import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { entrarComo, credencialDeTeste } from './fixtures'

function objeto(valor: unknown): Record<string, unknown> {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) throw new Error('Objeto JSON esperado.')
  return valor as Record<string, unknown>
}
async function baixarDocumento(pagina: Page) {
  await pagina.getByRole('button', { name: 'Exportar meus dados', exact: true }).click()
  const download = pagina.waitForEvent('download')
  await pagina.getByRole('button', { name: 'Baixar arquivo', exact: true }).click()
  const arquivo = await download
  expect(arquivo.suggestedFilename()).toMatch(/^alcateia-dados-\d{4}-\d{2}-\d{2}\.json$/)
  const caminho = await arquivo.path()
  if (!caminho) throw new Error('Download ausente.')
  const conteudo: unknown = JSON.parse(await readFile(caminho, 'utf8'))
  return objeto(conteudo)
}

test('arquivo exportado contém somente conta própria e família autorizada', async ({ page, context }) => {
  await entrarComo(page, 0)
  const documento = await baixarDocumento(page)
  expect(documento.formato).toBe(1)
  expect(objeto(documento.conta).email).toBe(credencialDeTeste(0).email)
  const familia = objeto(documento.alcateia)
  expect(familia.id).toBe('94000000-0000-4000-8000-000000000001')
  expect(familia.criador_id).toBeUndefined()
  for (const chave of ['membros', 'listas_compras', 'itens_compra', 'lembretes', 'versoes_lembrete', 'conclusoes_lembrete', 'transacoes', 'orcamentos_mensais']) {
    const registros = documento[chave]
    if (!Array.isArray(registros)) throw new Error('Coleção ausente: ' + chave)
    for (const registro of registros) {
      const dados = objeto(registro)
      expect(dados.alcateia_id).toBe(familia.id)
      expect(dados.criacao_hash).toBeUndefined()
      expect(dados.usuario_id).toBeUndefined()
      expect(dados.email).toBeUndefined()
    }
  }
  expect(documento.convites).toBeUndefined()
  expect(documento.tentativas_convite).toBeUndefined()
  await expect(page.getByText('Arquivo preparado para download.')).toBeVisible()
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Exportar meus dados', exact: true }).click()
  await page.getByRole('button', { name: 'Baixar arquivo', exact: true }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'Você está sem conexão' })).toBeVisible()
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await context.setOffline(false)
})

test('conta sem família exporta somente seus dados de conta', async ({ page }) => {
  await entrarComo(page, 3, '/entrar', null)
  await expect(page.getByRole('heading', { name: 'Vamos organizar sua casa?' })).toBeVisible()
  const documento = await baixarDocumento(page)
  expect(objeto(documento.conta).email).toBe(credencialDeTeste(3).email)
  expect(documento.alcateia).toBeNull()
  expect(documento.membros).toEqual([])
  expect(documento.itens_compra).toEqual([])
  expect(documento.transacoes).toEqual([])
})
