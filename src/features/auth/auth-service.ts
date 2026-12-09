import { obterSupabase } from '../../shared/lib/supabase'
import { exigirConexao } from '../../shared/lib/erros'

export async function entrar(email: string, senha: string) {
  exigirConexao()
  const { error } = await obterSupabase().auth.signInWithPassword({ email: email.trim(), password: senha })
  if (error) throw error
}

export async function cadastrar(email: string, senha: string, apelido: string, comConvite = false) {
  exigirConexao()
  const { data, error } = await obterSupabase().auth.signUp({
    email: email.trim(), password: senha,
    options: { data: { apelido: apelido.trim() }, emailRedirectTo: `${location.origin}/${comConvite ? 'convite' : 'entrar'}` },
  })
  if (error) throw error
  return data.session
}

export async function recuperarSenha(email: string) {
  exigirConexao()
  const { error } = await obterSupabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/redefinir-senha` })
  if (error) throw error
}

export async function redefinirSenha(senha: string) {
  exigirConexao()
  const { error } = await obterSupabase().auth.updateUser({ password: senha })
  if (error) throw error
}

export async function sair() {
  const { error } = await obterSupabase().auth.signOut({ scope: 'local' })
  if (error) throw error
}
