import { test, expect } from '@playwright/test'
import { clienteReal } from './cliente-real'
import { assinarAlcateia } from '../../src/shared/lib/realtime'

test('API financeira protege autoria, isolamento e concorrência de lançamentos e orçamento', async () => {
  test.setTimeout(60_000)
  const admin = await clienteReal(0)
  const membro = await clienteReal(4)
  const intruso = await clienteReal(2)
  const { data: familia } = await admin.cliente.from('alcateias').select('id').single()
  if (familia?.id !== '94000000-0000-4000-8000-000000000001') throw new Error('Exige família sintética dedicada.')
  const { data: autor } = await admin.cliente.from('membros_alcateia').select('*').eq('usuario_id', admin.usuarioId).is('removido_at', null).single()
  if (!autor) throw new Error('Autor de teste ausente.')
  const resposta = (await admin.cliente.rpc('gerar_convite', { familia: familia.id })).data
  if (!resposta || typeof resposta !== 'object' || Array.isArray(resposta)) throw new Error('Convite ausente.')
  const convite = resposta.convite
  if (!convite || typeof convite !== 'object' || Array.isArray(convite) || typeof convite.codigo !== 'string') throw new Error('Código ausente.')
  expect((await membro.cliente.rpc('entrar_com_convite', { codigo_informado: convite.codigo, apelido_informado: 'Pessoa QA5', chave_operacao: crypto.randomUUID() })).data).toMatchObject({ ok: true })
  const id = crypto.randomUUID()
  const mes = '2499-12-01'
  const { data: orcamentoAnterior } = await admin.cliente.from('orcamentos_mensais').select('*').eq('alcateia_id', familia.id).eq('mes', mes).maybeSingle()
  let removerMembro = async () => 'ok'
  let removerIntruso = async () => 'ok'
  try {
    const { data: vinculo } = await membro.cliente.from('membros_alcateia').select('*').eq('usuario_id', membro.usuarioId).is('removido_at', null).single()
    if (!vinculo) throw new Error('Membro de teste ausente.')
    expect((await membro.cliente.rpc('definir_orcamento', { familia: familia.id, mes_informado: mes, limite_informado: 10000 })).error?.code).toBe('42501')
    expect((await admin.cliente.rpc('alterar_papel', { familia: familia.id, membro_id: vinculo.id, novo_papel: 'admin', versao_esperada: vinculo.version })).error).toBeNull()
    const base = await admin.cliente.rpc('definir_orcamento', { familia: familia.id, mes_informado: mes, versao_esperada: orcamentoAnterior?.version ?? 0 })
    expect(base.error).toBeNull()
    if (!base.data) throw new Error('Orçamento inicial ausente.')
    let estadoMembro = ''
    let estadoIntruso = ''
    let eventosMembro = 0
    let eventosIntruso = 0
    removerMembro = assinarAlcateia(membro.cliente, membro.usuarioId, familia.id, () => { eventosMembro += 1 }, (estado) => { estadoMembro = estado })
    removerIntruso = assinarAlcateia(intruso.cliente, intruso.usuarioId, familia.id, () => { eventosIntruso += 1 }, (estado) => { estadoIntruso = estado })
    await expect.poll(() => estadoMembro, { timeout: 20_000 }).toBe('SUBSCRIBED')
    await expect.poll(() => estadoIntruso, { timeout: 20_000 }).toBe('SUBSCRIBED')
    const payload = { familia: familia.id, transacao: id, tipo_informado: 'despesa', valor_informado: 10, descricao_informada: 'Finanças QA API', categoria_informada: 'mercado', data_informada: '2499-12-09', status_informado: 'pendente' }
    const criacoes = await Promise.all([admin.cliente.rpc('criar_transacao', payload), admin.cliente.rpc('criar_transacao', payload)])
    expect(criacoes.every((resultado) => !resultado.error && resultado.data.id === id && resultado.data.version === 1 && resultado.data.autor_id === autor.id)).toBe(true)
    const edicoes = await Promise.all([
      admin.cliente.rpc('marcar_transacao', { familia: familia.id, transacao: id, versao_esperada: 1, status_informado: 'pago' }),
      membro.cliente.rpc('marcar_transacao', { familia: familia.id, transacao: id, versao_esperada: 1, status_informado: 'pendente' }),
    ])
    expect(edicoes.filter((resultado) => !resultado.error)).toHaveLength(1)
    expect(edicoes.filter((resultado) => resultado.error?.code === '40001')).toHaveLength(1)
    const orcamentos = await Promise.all([
      admin.cliente.rpc('definir_orcamento', { familia: familia.id, mes_informado: mes, versao_esperada: base.data.version, limite_informado: 10000 }),
      membro.cliente.rpc('definir_orcamento', { familia: familia.id, mes_informado: mes, versao_esperada: base.data.version, limite_informado: 20000 }),
    ])
    expect(orcamentos.filter((resultado) => !resultado.error)).toHaveLength(1)
    expect(orcamentos.filter((resultado) => resultado.error?.code === '40001')).toHaveLength(1)
    expect((await admin.cliente.rpc('criar_transacao', { ...payload, transacao: crypto.randomUUID(), valor_informado: 0.5 })).error?.code).toBe('22023')
    expect((await membro.cliente.from('transacoes').insert({ id: crypto.randomUUID(), alcateia_id: familia.id, tipo: 'receita', valor_centavos: 100, descricao: 'Bypass', categoria: 'outros', data: '2499-12-09', status: 'pago', criacao_hash: 'hash', autor_id: autor.id })).error?.code).toBe('42501')
    expect((await membro.cliente.from('transacoes').update({ autor_id: vinculo.id }).eq('id', id)).error?.code).toBe('42501')
    expect((await membro.cliente.from('transacoes').delete().eq('id', id)).error?.code).toBe('42501')
    expect((await intruso.cliente.from('transacoes').select('*').eq('id', id)).data).toEqual([])
    expect((await intruso.cliente.from('orcamentos_mensais').select('*').eq('alcateia_id', familia.id)).data).toEqual([])
    expect((await intruso.cliente.rpc('marcar_transacao', { familia: familia.id, transacao: id, versao_esperada: 2, status_informado: 'pago' })).error?.code).toBe('42501')
    const { data: salvo } = await admin.cliente.from('transacoes').select('*').eq('id', id).single()
    expect(salvo).toMatchObject({ version: 2, autor_id: autor.id, valor_centavos: 10 })
    await expect.poll(() => eventosMembro).toBeGreaterThan(0)
    expect(eventosIntruso).toBe(0)
  } finally {
    await removerMembro(); await removerIntruso()
    const { data: atual } = await admin.cliente.from('transacoes').select('*').eq('id', id).is('deleted_at', null).maybeSingle()
    if (atual) expect((await admin.cliente.rpc('excluir_transacao', { familia: familia.id, transacao: id, versao_esperada: atual.version })).error).toBeNull()
    const { data: orcamento } = await admin.cliente.from('orcamentos_mensais').select('*').eq('alcateia_id', familia.id).eq('mes', mes).maybeSingle()
    if (orcamento) expect((await admin.cliente.rpc('definir_orcamento', { familia: familia.id, mes_informado: mes, versao_esperada: orcamento.version, ...(orcamentoAnterior?.limite_centavos ? { limite_informado: orcamentoAnterior.limite_centavos } : {}) })).error).toBeNull()
    const { data: vinculo } = await membro.cliente.from('membros_alcateia').select('*').eq('usuario_id', membro.usuarioId).is('removido_at', null).maybeSingle()
    if (vinculo) expect((await membro.cliente.rpc('remover_membro', { familia: familia.id, membro_id: vinculo.id, versao_esperada: vinculo.version })).error).toBeNull()
    await Promise.all([admin.cliente.auth.signOut({ scope: 'local' }), membro.cliente.auth.signOut({ scope: 'local' }), intruso.cliente.auth.signOut({ scope: 'local' })])
  }
})
