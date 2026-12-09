import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'
import { normalizarFuso } from '../../shared/lib/fusos'
import { interpretarConvite, validarResposta } from './alcateia-service'
import type { Alcateia, Membro } from './alcateia-repository'

export async function gerarConvite(familia: string) {
  exigirConexao()
  const { data, error } = await obterSupabase().rpc('gerar_convite', { familia })
  if (error) throw error
  return interpretarConvite(validarResposta(data).convite)
}

export async function revogarConvite(familia: string, conviteId: string) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('revogar_convite', { familia, convite_id: conviteId })
  if (error) throw error
}

export async function configurarAlcateia(alcateia: Alcateia, nome: string, fuso: string) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('configurar_alcateia', { familia: alcateia.id, nome_informado: nome.trim(), fuso_informado: normalizarFuso(fuso), versao_esperada: alcateia.version })
  if (error) throw error
}

export async function alterarPapel(membro: Membro, papel: 'admin' | 'membro') {
  exigirConexao()
  const { error } = await obterSupabase().rpc('alterar_papel', { familia: membro.alcateia_id, membro_id: membro.id, novo_papel: papel, versao_esperada: membro.version })
  if (error) throw error
}

export async function removerMembro(membro: Membro) {
  exigirConexao()
  const { error } = await obterSupabase().rpc('remover_membro', { familia: membro.alcateia_id, membro_id: membro.id, versao_esperada: membro.version })
  if (error) throw error
}
