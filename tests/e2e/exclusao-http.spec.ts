import { test, expect } from '@playwright/test'
import { readFileSync, existsSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import type { Database, Json } from '../../src/shared/lib/database.types'

interface Credencial { id: string; email: string; password: string }
const caminho = '.qa/privacy-credentials.json'
const credenciais: Credencial[] = existsSync(caminho) ? JSON.parse(readFileSync(caminho, 'utf8')) as Credencial[] : []
const ambiente = readFileSync('.env.local', 'utf8')
const url = ambiente.match(/^VITE_SUPABASE_URL=(.+)$/m)?.[1]?.trim() ?? ''
const chave = ambiente.match(/^VITE_SUPABASE_PUBLISHABLE_KEY=(.+)$/m)?.[1]?.trim() ?? ''
async function conectar(indice: number) {
  const credencial = credenciais[indice]
  if (!credencial) throw new Error('Provisione as fixtures descartáveis de exclusão.')
  const cliente = createClient<Database>(url, chave, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await cliente.auth.signInWithPassword(credencial)
  expect(error?.message).toBeUndefined()
  if (!data.session) throw new Error('Sessão descartável ausente.')
  return { cliente, credencial, token: data.session.access_token }
}
type Conexao = Awaited<ReturnType<typeof conectar>>
async function pedir(conexao: Conexao, tipo: 'conta' | 'alcateia', familia: string | null, confirmacao: string, operacao = crypto.randomUUID(), senha = conexao.credencial.password) {
  const resposta = await fetch(`${url}/functions/v1/excluir-dados`, { method: 'POST', headers: { Authorization: `Bearer ${conexao.token}`, apikey: chave, 'Content-Type': 'application/json' }, body: JSON.stringify({ chave: operacao, tipo, familia, confirmacao, senha }) })
  return { status: resposta.status, corpo: await resposta.json() as unknown }
}
function codigoDoConvite(valor: Json): string {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) throw new Error('Convite ausente.')
  const convite = valor.convite
  if (!convite || typeof convite !== 'object' || Array.isArray(convite) || typeof convite.codigo !== 'string') throw new Error('Convite ausente.')
  return convite.codigo
}
test.describe('Exclusão com Edge/Auth reais e contas descartáveis', () => {
  test.skip(credenciais.length !== 5, 'Requer cinco contas descartáveis provisionadas; elas serão excluídas.')
  test('reautentica, preserva família, apaga Auth e repete pedidos sem efeitos adicionais', async () => {
    test.setTimeout(120_000)
    const admin = await conectar(0), membro = await conectar(1), outra = await conectar(2)
    const familia = crypto.randomUUID(), familiaB = crypto.randomUUID()
    const criada = await admin.cliente.rpc('criar_alcateia', { nome_informado: 'Exclusão HTTP A', apelido_informado: 'Admin descartável', chave_operacao: familia })
    expect(criada.error).toBeNull()
    expect((await membro.cliente.rpc('entrar_com_convite', { codigo_informado: codigoDoConvite(criada.data), apelido_informado: 'Membro descartável', chave_operacao: crypto.randomUUID() })).error).toBeNull()
    expect((await outra.cliente.rpc('criar_alcateia', { nome_informado: 'Exclusão HTTP B', apelido_informado: 'Outra conta', chave_operacao: familiaB })).error).toBeNull()
    const lancamento = crypto.randomUUID()
    expect((await membro.cliente.rpc('criar_transacao', { familia, transacao: lancamento, tipo_informado: 'despesa', valor_informado: 123, descricao_informada: 'Conteúdo preservado', categoria_informada: 'outros', data_informada: '2026-12-09', status_informado: 'pago' })).error).toBeNull()
    expect((await pedir(admin, 'conta', null, 'EXCLUIR MINHA CONTA')).corpo).toEqual({ erro: 'ultimo_admin' })
    expect((await pedir(membro, 'alcateia', familia, 'Exclusão HTTP A')).corpo).toEqual({ erro: 'sem_permissao' })
    expect((await pedir(membro, 'conta', null, 'EXCLUIR MINHA CONTA', crypto.randomUUID(), 'senha-incorreta')).corpo).toEqual({ erro: 'senha_incorreta' })
    const operacao = crypto.randomUUID()
    const resultados = await Promise.all([pedir(membro, 'conta', null, 'EXCLUIR MINHA CONTA', operacao), pedir(membro, 'conta', null, 'EXCLUIR MINHA CONTA', operacao)])
    for (const resultado of resultados) expect(resultado).toEqual({ status: 200, corpo: { status: 'concluido' } })
    expect((await pedir(membro, 'conta', null, 'EXCLUIR MINHA CONTA', operacao)).corpo).toEqual({ status: 'concluido' })
    expect((await membro.cliente.auth.signInWithPassword(membro.credencial)).error).not.toBeNull()
    expect((await membro.cliente.from('transacoes').select('id')).data).toEqual([])
    const preservado = await admin.cliente.from('transacoes').select('*').eq('id', lancamento).single()
    expect(preservado.data?.autor_id).toBeNull()
    expect(preservado.data?.descricao).toBe('Conteúdo preservado')
    const apagarFamilia = crypto.randomUUID()
    expect((await pedir(admin, 'alcateia', familia, 'Exclusão HTTP A', apagarFamilia)).corpo).toEqual({ status: 'concluido' })
    expect((await pedir(admin, 'alcateia', familia, 'Exclusão HTTP A', apagarFamilia)).corpo).toEqual({ status: 'concluido' })
    expect((await admin.cliente.from('membros_alcateia').select('id')).data).toEqual([])
    expect((await admin.cliente.auth.getUser()).error).toBeNull()
    expect((await outra.cliente.from('alcateias').select('id').single()).data?.id).toBe(familiaB)
    expect((await pedir(admin, 'conta', null, 'EXCLUIR MINHA CONTA')).corpo).toEqual({ status: 'concluido' })
    expect((await pedir(outra, 'alcateia', familiaB, 'Exclusão HTTP B')).corpo).toEqual({ status: 'concluido' })
    expect((await pedir(outra, 'conta', null, 'EXCLUIR MINHA CONTA')).corpo).toEqual({ status: 'concluido' })
  })
  test('rejeita JWT falso, sessão revogada, RPC direto e excesso de senha incorreta', async () => {
    test.setTimeout(120_000)
    const limite = await conectar(3), revogada = await conectar(4)
    expect((await limite.cliente.rpc('autorizar_tentativa_exclusao', { identidade: limite.credencial.id, sessao: crypto.randomUUID() })).error).not.toBeNull()
    expect((await pedir({ ...limite, token: 'invalido' }, 'conta', null, 'EXCLUIR MINHA CONTA')).status).toBe(401)
    expect((await revogada.cliente.auth.signOut({ scope: 'local' })).error).toBeNull()
    expect((await pedir(revogada, 'conta', null, 'EXCLUIR MINHA CONTA')).corpo).toEqual({ erro: 'nao_autenticado' })
    const tentativas = await Promise.all(Array.from({ length: 6 }, () => pedir(limite, 'conta', null, 'EXCLUIR MINHA CONTA', crypto.randomUUID(), 'senha-errada')))
    expect(tentativas.filter(x => x.status === 429)).toHaveLength(1)
    expect(tentativas.filter(x => x.status === 400 && JSON.stringify(x.corpo) === JSON.stringify({ erro: 'senha_incorreta' }))).toHaveLength(5)
    const novaSessao = await conectar(4)
    expect((await pedir(novaSessao, 'conta', null, 'EXCLUIR MINHA CONTA')).corpo).toEqual({ status: 'concluido' })
  })
})
