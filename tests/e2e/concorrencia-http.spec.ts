import { test, expect } from '@playwright/test'
import { clienteReal } from './cliente-real'

type Cliente = Awaited<ReturnType<typeof clienteReal>>
const FAMILIA_QA = '94000000-0000-4000-8000-000000000001'

async function gerarCodigo(admin: Cliente) {
  const { data, error } = await admin.cliente.rpc('gerar_convite', { familia: FAMILIA_QA })
  expect(error).toBeNull()
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Convite ausente.')
  const convite = data.convite
  if (!convite || typeof convite !== 'object' || Array.isArray(convite) || typeof convite.codigo !== 'string') throw new Error('Código ausente.')
  return convite.codigo
}

function entrar(cliente: Cliente, codigo: string) {
  return cliente.cliente.rpc('entrar_com_convite', { codigo_informado: codigo, apelido_informado: 'Pessoa QA', chave_operacao: crypto.randomUUID() })
}

async function vinculo(cliente: Cliente) {
  const { data, error } = await cliente.cliente.from('membros_alcateia').select('*').eq('usuario_id', cliente.usuarioId).is('removido_at', null).maybeSingle()
  expect(error).toBeNull()
  return data
}

test('HTTP simultâneo preserva convite único, quinta vaga, último admin, compras e conclusão', async () => {
  test.setTimeout(90_000)
  // Resetar as fixtures de compartilhamento e onboarding antes da suíte.
  const [admin, primeiro, segundo, terceiro, quarto, quinto] = await Promise.all([0, 1, 4, 5, 6, 3].map(clienteReal))
  if (!admin || !primeiro || !segundo || !terceiro || !quarto || !quinto) throw new Error('Fixtures insuficientes.')
  expect((await vinculo(admin))?.alcateia_id).toBe(FAMILIA_QA)
  const participantes = [primeiro, segundo, terceiro, quarto, quinto]
  for (const participante of participantes) expect(await vinculo(participante)).toBeNull()
  const lista = crypto.randomUUID()
  const lembrete = crypto.randomUUID()
  try {
    const codigo = await gerarCodigo(admin)
    const disputa = await Promise.all([entrar(primeiro, codigo), entrar(segundo, codigo)])
    expect(disputa.filter((resposta) => resposta.data && typeof resposta.data === 'object' && !Array.isArray(resposta.data) && resposta.data.ok === true)).toHaveLength(1)
    expect(disputa.filter((resposta) => resposta.data && typeof resposta.data === 'object' && !Array.isArray(resposta.data) && resposta.data.erro === 'convite_indisponivel')).toHaveLength(1)
    const semVinculo = await vinculo(primeiro) ? segundo : primeiro
    expect((await entrar(semVinculo, await gerarCodigo(admin))).data).toMatchObject({ ok: true })
    expect((await entrar(terceiro, await gerarCodigo(admin))).data).toMatchObject({ ok: true })
    const membro = await vinculo(primeiro)
    if (!membro) throw new Error('Membro ausente.')
    expect((await admin.cliente.rpc('alterar_papel', { familia: FAMILIA_QA, membro_id: membro.id, novo_papel: 'admin', versao_esperada: membro.version })).error).toBeNull()
    // Emissores diferentes preservam os dois convites para disputar a última vaga.
    const codigoAdmin = await gerarCodigo(admin)
    const codigoOutro = await gerarCodigo(primeiro)
    const vagas = await Promise.all([entrar(quarto, codigoAdmin), entrar(quinto, codigoOutro)])
    expect(vagas.filter((resposta) => resposta.data && typeof resposta.data === 'object' && !Array.isArray(resposta.data) && resposta.data.ok === true)).toHaveLength(1)
    expect(vagas.filter((resposta) => resposta.data && typeof resposta.data === 'object' && !Array.isArray(resposta.data) && resposta.data.erro === 'convite_indisponivel')).toHaveLength(1)
    expect((await admin.cliente.from('membros_alcateia').select('id').is('removido_at', null)).data).toHaveLength(5)
    const papeis = await Promise.all([admin, primeiro].map(async (cliente) => {
      const atual = await vinculo(cliente)
      if (!atual) throw new Error('Admin ausente.')
      return { cliente, atual }
    }))
    const rebaixamentos = await Promise.all(papeis.map(({ cliente, atual }) => cliente.cliente.rpc('alterar_papel', { familia: FAMILIA_QA, membro_id: atual.id, novo_papel: 'membro', versao_esperada: atual.version })))
    expect(rebaixamentos.filter((resposta) => !resposta.error)).toHaveLength(1)
    expect(rebaixamentos.filter((resposta) => resposta.error?.message === 'ultimo_admin')).toHaveLength(1)
    expect((await admin.cliente.from('membros_alcateia').select('id').is('removido_at', null).eq('papel', 'admin')).data).toHaveLength(1)
    expect((await admin.cliente.rpc('criar_lista', { familia: FAMILIA_QA, lista, nome_informado: `Feira QA concorrência ${Date.now()}` })).error).toBeNull()
    const item = crypto.randomUUID()
    expect((await admin.cliente.rpc('adicionar_item', { familia: FAMILIA_QA, lista, item, nome_informado: 'Disputa HTTP' })).error).toBeNull()
    const compras = await Promise.all([admin, primeiro].map(({ cliente }) => cliente.rpc('marcar_item', { familia: FAMILIA_QA, lista, item, comprado_informado: true, versao_esperada: 1 })))
    expect(compras.filter((resposta) => !resposta.error)).toHaveLength(1)
    expect(compras.filter((resposta) => resposta.error?.code === '40001')).toHaveLength(1)
    expect((await admin.cliente.rpc('criar_lembrete', { familia: FAMILIA_QA, lembrete, titulo_informado: 'Agenda QA concorrência HTTP', data_ancora_informada: '2499-12-09', recorrencia_informada: 'unico' })).error).toBeNull()
    const conclusoes = await Promise.all([admin, primeiro].map(({ cliente }) => cliente.rpc('concluir_ocorrencia', { familia: FAMILIA_QA, lembrete, data_informada: '2499-12-09', versao_serie: 1 })))
    expect(conclusoes.every((resposta) => !resposta.error && resposta.data.version === 1)).toBe(true)
    expect(conclusoes[0]?.data?.id).toBe(conclusoes[1]?.data?.id)
  } finally {
    const atualAdmin = await vinculo(admin)
    if (atualAdmin?.papel === 'membro') expect((await primeiro.cliente.rpc('alterar_papel', { familia: FAMILIA_QA, membro_id: atualAdmin.id, novo_papel: 'admin', versao_esperada: atualAdmin.version })).error).toBeNull()
    const listaAtual = (await admin.cliente.from('listas_compras').select('version').eq('id', lista).is('deleted_at', null).maybeSingle()).data
    if (listaAtual) expect((await admin.cliente.rpc('excluir_lista', { familia: FAMILIA_QA, lista, versao_esperada: listaAtual.version })).error).toBeNull()
    const lembreteAtual = (await admin.cliente.from('lembretes').select('version').eq('id', lembrete).is('deleted_at', null).maybeSingle()).data
    if (lembreteAtual) expect((await admin.cliente.rpc('excluir_lembrete', { familia: FAMILIA_QA, lembrete, versao_esperada: lembreteAtual.version })).error).toBeNull()
    for (const participante of participantes) {
      const atual = await vinculo(participante)
      if (atual?.alcateia_id === FAMILIA_QA) expect((await participante.cliente.rpc('remover_membro', { familia: FAMILIA_QA, membro_id: atual.id, versao_esperada: atual.version })).error).toBeNull()
    }
    await Promise.all([admin, ...participantes].map(({ cliente }) => cliente.auth.signOut({ scope: 'local' })))
  }
})

test('seis requisições HTTP respeitam a quota de cinco tentativas', async () => {
  const usuario = await clienteReal(2)
  try {
    const respostas = await Promise.all(Array.from({ length: 6 }, () => entrar(usuario, 'INVALIDO')))
    expect(respostas.filter((resposta) => resposta.data && typeof resposta.data === 'object' && !Array.isArray(resposta.data) && resposta.data.erro === 'ja_possui_alcateia')).toHaveLength(5)
    expect(respostas.filter((resposta) => resposta.data && typeof resposta.data === 'object' && !Array.isArray(resposta.data) && resposta.data.erro === 'limite_de_tentativas')).toHaveLength(1)
  } finally {
    await usuario.cliente.auth.signOut({ scope: 'local' })
  }
})
