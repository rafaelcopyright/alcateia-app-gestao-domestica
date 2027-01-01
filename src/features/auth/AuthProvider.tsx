import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { obterSupabase } from '../../shared/lib/supabase'
import { queryClient } from '../../shared/lib/query-client'
import { mensagemDeErro } from '../../shared/lib/erros'
import { AuthContext } from './auth-context'

import { limparConvite } from '../alcateia/convite-pendente'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, definirSessao] = useState<Session | null>(null)
  const [carregando, definirCarregando] = useState(true)
  const [recuperacao, definirRecuperacao] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const usuarioAnterior = useRef<string | undefined>(undefined)

  useEffect(() => {
    const cliente = obterSupabase()
    let ativo = true
    function atualizar(novaSessao: Session | null) {
      if (!ativo) return
      if (usuarioAnterior.current !== novaSessao?.user.id) {
        void queryClient.cancelQueries()
        queryClient.clear()
        navigator.serviceWorker?.controller?.postMessage({ tipo: 'LIMPAR_CACHE_PRIVADO' })
        // Remove só os canais desta sessão; uma conexão nova pode nascer durante o cleanup.
        for (const canal of cliente.getChannels()) void cliente.removeChannel(canal)
      }
      usuarioAnterior.current = novaSessao?.user.id
      definirSessao(novaSessao)
      definirCarregando(false)
    }
    const { data } = cliente.auth.onAuthStateChange((evento, novaSessao) => {
      atualizar(novaSessao)
      if (evento === 'PASSWORD_RECOVERY') definirRecuperacao(true)
      if (evento === 'SIGNED_OUT') { limparConvite(); definirRecuperacao(false) }
    })
    void cliente.auth.getSession().then(({ data: resultado, error }) => {
      if (!ativo) return
      if (error) definirErro(mensagemDeErro(error))
      atualizar(resultado.session)
    }).catch((falha: unknown) => {
      if (!ativo) return
      definirErro(mensagemDeErro(falha))
      definirCarregando(false)
    })
    return () => { ativo = false; data.subscription.unsubscribe() }
  }, [])

  return <AuthContext.Provider value={{ sessao, carregando, recuperacao, erro, encerrarRecuperacao: () => definirRecuperacao(false) }}>{children}</AuthContext.Provider>
}
