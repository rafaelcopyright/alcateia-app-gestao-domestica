import { createClient } from '@supabase/supabase-js'
import type { BancoExclusao } from './banco.ts'
import { FalhaExclusao, lerPedido, traduzirFalha, UUID } from './contrato.ts'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
const opcoesAuth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
function ambiente(nome: string): string {
  const valor = Deno.env.get(nome)
  if (!valor) throw new FalhaExclusao('servico_indisponivel', 503)
  return valor
}
function responder(valor: object, status = 200): Response {
  return new Response(JSON.stringify(valor), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
}
async function excluir(request: Request): Promise<Response> {
  const token = request.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if (!token) throw new FalhaExclusao('nao_autenticado', 401)
  const url = ambiente('SUPABASE_URL')
  const autenticacao = createClient<BancoExclusao>(url, ambiente('SUPABASE_ANON_KEY'), { auth: opcoesAuth })
  const verificado = await autenticacao.auth.getClaims(token)
  const claims = verificado.data?.claims
  if (verificado.error || !claims || claims.role !== 'authenticated' || claims.iss !== `${url}/auth/v1` || !UUID.test(claims.sub) || typeof claims.session_id !== 'string' || !UUID.test(claims.session_id)) throw new FalhaExclusao('nao_autenticado', 401)
  const texto = await request.text()
  if (texto.length > 4096) throw new FalhaExclusao('entrada_invalida')
  let corpo: unknown
  try { corpo = JSON.parse(texto) } catch { throw new FalhaExclusao('entrada_invalida') }
  const pedido = lerPedido(corpo)
  const servidor = createClient<BancoExclusao>(url, ambiente('SUPABASE_SERVICE_ROLE_KEY'), { auth: opcoesAuth })
  const argumentos = { identidade: claims.sub, chave_operacao: pedido.chave, tipo_informado: pedido.tipo === 'troca' ? 'alcateia' : pedido.tipo, familia: pedido.familia }
  const consultar = async () => {
    const resultado = await servidor.rpc('consultar_exclusao', argumentos)
    if (resultado.error) traduzirFalha(resultado.error)
    return resultado.data
  }
  if (await consultar() === 'concluido') return responder({ status: 'concluido' })
  const identidade = await autenticacao.auth.getUser(token)
  if (identidade.error || identidade.data.user?.id !== claims.sub || !identidade.data.user.email) {
    if (await consultar() === 'concluido') return responder({ status: 'concluido' })
    throw new FalhaExclusao('nao_autenticado', 401)
  }
  const tentativa = await servidor.rpc('autorizar_tentativa_exclusao', { identidade: claims.sub, sessao: claims.session_id })
  if (tentativa.error) traduzirFalha(tentativa.error)
  if (!tentativa.data) throw new FalhaExclusao('limite_de_tentativas', 429)
  const reautenticacao = await autenticacao.auth.signInWithPassword({ email: identidade.data.user.email, password: pedido.senha })
  if (reautenticacao.error || reautenticacao.data.user?.id !== claims.sub) throw new FalhaExclusao('senha_incorreta', 400)
  const saida = await autenticacao.auth.signOut({ scope: 'local' })
  if (saida.error) throw new FalhaExclusao('falha_exclusao', 503)
  if (pedido.tipo === 'troca') {
    if (!pedido.convite || !pedido.familia) throw new FalhaExclusao('entrada_invalida')
    const troca = await servidor.rpc('trocar_casa_individual', {
      identidade: claims.sub, familia: pedido.familia, chave_operacao: pedido.chave,
      sessao: claims.session_id, confirmacao: pedido.confirmacao, codigo: pedido.convite,
    })
    if (troca.error) traduzirFalha(troca.error)
    return responder({ status: 'concluido' })
  }
  const processar = () => servidor.rpc('processar_exclusao', { ...argumentos, sessao: claims.session_id, confirmacao: pedido.confirmacao })
  const resultado = await processar()
  if (resultado.error) traduzirFalha(resultado.error)
  if (pedido.tipo === 'alcateia' || resultado.data === 'concluido') return responder({ status: 'concluido' })
  const removida = await servidor.auth.admin.deleteUser(claims.sub, false)
  if (removida.error) {
    if (await consultar() === 'concluido') return responder({ status: 'concluido' })
    const revalidacao = await processar()
    if (revalidacao.error) traduzirFalha(revalidacao.error)
    throw new FalhaExclusao('falha_exclusao', 503)
  }
  return responder({ status: 'concluido' })
}
Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors })
  if (request.method !== 'POST') return responder({ erro: 'metodo_invalido' }, 405)
  try { return await excluir(request) } catch (erro) {
    return erro instanceof FalhaExclusao ? responder({ erro: erro.codigo }, erro.status) : responder({ erro: 'falha_exclusao' }, 503)
  }
})
