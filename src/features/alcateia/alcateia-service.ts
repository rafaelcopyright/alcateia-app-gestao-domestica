import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'
import type { Json } from '../../shared/lib/database.types'

export interface Convite { id: string; codigo: string; expiraEm: string }
export interface ResultadoOnboarding { alcateiaId: string; convite: Convite | null; precisaRegenerar: boolean }

function objeto(valor: Json | undefined): valor is { [chave: string]: Json | undefined } {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

export function interpretarConvite(valor: Json | undefined): Convite {
  if (!objeto(valor) || typeof valor.id !== 'string' || typeof valor.codigo !== 'string' || typeof valor.expira_em !== 'string') throw new Error('resposta_invalida')
  return { id: valor.id, codigo: valor.codigo, expiraEm: valor.expira_em }
}

export function validarResposta(valor: Json): { [chave: string]: Json | undefined } {
  if (!objeto(valor) || typeof valor.ok !== 'boolean') throw new Error('resposta_invalida')
  if (!valor.ok) throw new Error(typeof valor.erro === 'string' ? valor.erro : 'resposta_invalida')
  return valor
}

export function pareceConvite(nome: string) {
  const codigo = nome.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
  return /^ALC[A-Z0-9]{10}$/.test(codigo) || /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/.test(codigo)
}

export async function validarConvite(codigo: string): Promise<boolean> {
  exigirConexao()
  const { data, error } = await obterSupabase().rpc('validar_convite', { codigo_informado: codigo })
  if (error) throw error
  const { disponivel } = validarResposta(data)
  if (typeof disponivel !== 'boolean') throw new Error('resposta_invalida')
  return disponivel
}

export async function criarAlcateia(nome: string, apelido: string, chave: string): Promise<ResultadoOnboarding> {
  exigirConexao()
  const { data, error } = await obterSupabase().rpc('criar_alcateia', { nome_informado: nome.trim(), apelido_informado: apelido.trim(), chave_operacao: chave })
  if (error) throw error
  const resultado = validarResposta(data)
  if (typeof resultado.alcateia_id !== 'string') throw new Error('resposta_invalida')
  return { alcateiaId: resultado.alcateia_id, convite: resultado.convite ? interpretarConvite(resultado.convite) : null, precisaRegenerar: resultado.convite_precisa_regenerar === true }
}

export async function entrarComConvite(codigo: string, apelido: string, chave: string): Promise<void> {
  exigirConexao()
  const { data, error } = await obterSupabase().rpc('entrar_com_convite', { codigo_informado: codigo, apelido_informado: apelido.trim(), chave_operacao: chave })
  if (error) throw error
  validarResposta(data)
}
