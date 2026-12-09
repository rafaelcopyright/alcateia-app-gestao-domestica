import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'

export interface EstadoAutenticacao {
  sessao: Session | null
  carregando: boolean
  recuperacao: boolean
  erro: string | null
  encerrarRecuperacao: () => void
}

export const AuthContext = createContext<EstadoAutenticacao | null>(null)

export function useAutenticacao() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('Contexto de autenticação ausente.')
  return contexto
}
