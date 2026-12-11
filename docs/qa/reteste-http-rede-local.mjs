import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, URL } from 'node:url'

// Usa apenas a fixture de onboarding autorizada; não registra credenciais ou convite.
const credenciais = JSON.parse(await readFile(new URL('../../.qa/credentials.json', import.meta.url), 'utf8'))
const navegador = await chromium.launch({ channel: 'chrome', headless: true })
const resultado = { ferramenta: 'Playwright Chrome isolado (fallback autorizado)', versao: navegador.version(), url: 'http://192.168.1.7:4173', viewport: '390x844', errosPagina: [], gravacoes: [] }
try {
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 } })
  const pagina = await contexto.newPage()
  pagina.on('pageerror', erro => resultado.errosPagina.push(erro.message))
  pagina.on('response', resposta => {
    const caminho = new URL(resposta.url()).pathname
    if (/\/rpc\/(criar_alcateia|adicionar_item)/.test(caminho)) resultado.gravacoes.push({ caminho, status: resposta.status() })
  })
  await pagina.goto(`${resultado.url}/entrar`)
  resultado.contexto = await pagina.evaluate(() => ({ seguro: globalThis.isSecureContext, randomUUID: typeof globalThis.crypto.randomUUID, getRandomValues: typeof globalThis.crypto.getRandomValues, scripts: [...globalThis.document.scripts].map(script => script.src).filter(Boolean) }))
  await pagina.getByLabel('E-mail', { exact: true }).fill(credenciais[3].email)
  await pagina.getByLabel('Senha', { exact: true }).fill(credenciais[3].password)
  await pagina.getByRole('button', { name: 'Entrar na minha Alcateia' }).click()
  await pagina.getByRole('heading', { name: 'Vamos organizar sua casa?' }).waitFor({ timeout: 30000 })
  resultado.fixtureSemFamilia = true
  await pagina.getByLabel('Nome da Alcateia', { exact: true }).fill('Casa Onboarding QA')
  await pagina.getByRole('button', { name: 'Criar Alcateia', exact: true }).click()
  await pagina.getByRole('heading', { name: 'Sua Alcateia está pronta.' }).waitFor({ timeout: 30000 })
  resultado.familiaCriada = true
  await pagina.getByRole('link', { name: 'Ir para as compras' }).click()
  await pagina.getByRole('heading', { name: 'Compras', exact: true }).waitFor()
  await pagina.getByRole('textbox', { name: 'Novo item', exact: true }).fill('QA HTTP Café')
  await pagina.getByRole('textbox', { name: 'Novo item', exact: true }).press('Enter')
  await pagina.getByText('QA HTTP Café', { exact: true }).waitFor({ timeout: 30000 })
  resultado.itemCriado = true
  await pagina.reload()
  await pagina.getByText('QA HTTP Café', { exact: true }).waitFor({ timeout: 30000 })
  resultado.itemPersistidoAposReload = true
  await pagina.screenshot({ path: fileURLToPath(new URL('http-rede-local-32c06cd.png', import.meta.url)), fullPage: true })
  resultado.aprovadoNoEscopo = resultado.errosPagina.length === 0
} catch (erro) {
  resultado.aprovadoNoEscopo = false
  resultado.erro = erro.message.slice(0,1500)
} finally {
  await navegador.close()
  await writeFile(new URL('http-rede-local-32c06cd.json', import.meta.url), JSON.stringify(resultado, null, 2))
  globalThis.console.log(JSON.stringify(resultado, null, 2))
}
