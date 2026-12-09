import { test, expect } from '@playwright/test'
import { clienteReal } from './cliente-real'
import { entrarComo } from './fixtures'
import { assinarAlcateia } from '../../src/shared/lib/realtime'

test('duas sessões recebem alterações e família alheia não recebe eventos', async ({ page, browser }) => {
  test.setTimeout(60_000)
  const admin = await clienteReal(0)
  const membro = await clienteReal(1)
  const intruso = await clienteReal(2)
  const { data: familia, error } = await admin.cliente.from('alcateias').select('*').single()
  expect(error).toBeNull()
  if (!familia) throw new Error('Família de teste ausente.')
  const emissao = await admin.cliente.rpc('gerar_convite', { familia: familia.id })
  if (emissao.error) throw emissao.error
  const resposta = emissao.data
  if (typeof resposta !== 'object' || resposta === null || Array.isArray(resposta)) throw new Error('Resposta de convite inválida.')
  const convite = resposta.convite
  if (typeof convite !== 'object' || convite === null || Array.isArray(convite) || typeof convite.codigo !== 'string') throw new Error('Código de convite ausente.')
  const entrada = await membro.cliente.rpc('entrar_com_convite', { codigo_informado: convite.codigo, apelido_informado: 'Lia QA', chave_operacao: crypto.randomUUID() })
  if (entrada.error) throw entrada.error
  expect(entrada.data).toMatchObject({ ok: true })
  const contextoMembro = await browser.newContext()
  const paginaMembro = await contextoMembro.newPage()
  let eventosMembro = 0
  let eventosIntruso = 0
  let estadoMembro = ''
  let estadoIntruso = ''
  const removerMembro = assinarAlcateia(membro.cliente, membro.usuarioId, familia.id, () => { eventosMembro += 1 }, (estado) => { estadoMembro = estado })
  const removerIntruso = assinarAlcateia(intruso.cliente, intruso.usuarioId, familia.id, () => { eventosIntruso += 1 }, (estado) => { estadoIntruso = estado })
  try {
    await expect.poll(() => estadoMembro).toBe('SUBSCRIBED')
    await expect.poll(() => estadoIntruso).toBe('SUBSCRIBED')
    await entrarComo(page, 0)
    await entrarComo(paginaMembro, 1, 'http://127.0.0.1:4173/entrar')
    await expect(paginaMembro.getByRole('heading', { name: 'Nossa Alcateia' })).toBeVisible()
    await page.getByRole('button', { name: 'Editar configurações' }).click()
    await page.getByLabel('Nome da Alcateia').fill('Casa do Ipê em tempo real')
    await page.getByRole('button', { name: 'Salvar configurações' }).click()
    await expect(paginaMembro.locator('.page-header .eyebrow')).toHaveText('Casa do Ipê em tempo real', { timeout: 4000 })
    await expect.poll(() => eventosMembro).toBeGreaterThan(0)
    expect(eventosIntruso).toBe(0)
    await contextoMembro.setOffline(true)
    await expect(paginaMembro.getByRole('status').filter({ hasText: 'Sem conexão' })).toBeVisible()
    await page.getByRole('button', { name: 'Editar configurações' }).click()
    await page.getByLabel('Nome da Alcateia').fill('Casa do Ipê')
    await page.getByRole('button', { name: 'Salvar configurações' }).click()
    await contextoMembro.setOffline(false)
    await expect(paginaMembro.locator('.page-header .eyebrow')).toHaveText('Casa do Ipê', { timeout: 8000 })
    expect(eventosIntruso).toBe(0)
  } finally {
    await removerMembro()
    await removerIntruso()
    expect(membro.cliente.getChannels()).toHaveLength(0)
    expect(intruso.cliente.getChannels()).toHaveLength(0)
    const vinculo = await membro.cliente.from('membros_alcateia').select('*').eq('usuario_id', membro.usuarioId).is('removido_at', null).single()
    if (vinculo.data) {
      const saida = await membro.cliente.rpc('remover_membro', { familia: familia.id, membro_id: vinculo.data.id, versao_esperada: vinculo.data.version })
      expect(saida.error).toBeNull()
    }
    const atual = await admin.cliente.from('alcateias').select('*').eq('id', familia.id).single()
    if (atual.data && atual.data.nome !== 'Casa do Ipê') {
      const restauracao = await admin.cliente.rpc('configurar_alcateia', { familia: familia.id, nome_informado: 'Casa do Ipê', fuso_informado: atual.data.fuso, versao_esperada: atual.data.version })
      expect(restauracao.error).toBeNull()
    }
    await contextoMembro.close()
    await Promise.all([admin.cliente.auth.signOut(), membro.cliente.auth.signOut(), intruso.cliente.auth.signOut()])
  }
})

test('cleanup pendente não remove canal da próxima montagem', async () => {
  const { cliente, usuarioId } = await clienteReal(0)
  const { data: familia } = await cliente.from('alcateias').select('id').single()
  if (!familia) throw new Error('Família de teste ausente.')
  for (let tentativa = 0; tentativa < 3; tentativa += 1) {
    const removerAnterior = assinarAlcateia(cliente, usuarioId, familia.id, () => undefined, () => undefined)
    const limpeza = removerAnterior()
    let estado = ''
    const removerAtual = assinarAlcateia(cliente, usuarioId, familia.id, () => undefined, (novoEstado) => { estado = novoEstado })
    await limpeza
    await expect.poll(() => estado).toBe('SUBSCRIBED')
    expect(cliente.getChannels()).toHaveLength(1)
    await removerAtual()
    expect(cliente.getChannels()).toHaveLength(0)
  }
  await cliente.auth.signOut({ scope: 'local' })
  await cliente.realtime.disconnect()
})
