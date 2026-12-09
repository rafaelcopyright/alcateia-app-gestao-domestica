import { useEffect, useRef, useState } from 'react'
import { obterSupabase } from './supabase'
import { assinarAlcateia } from './realtime'
import { queryClient } from './query-client'
import { revalidarDadosFamilia } from './revalidar-dados'
import type { ContextoAlcateia } from '../../features/alcateia/alcateia-repository'

export function useSincronizacao(usuarioId: string, familiaId: string) {
  const [online, definirOnline] = useState(navigator.onLine)
  const [conectado, definirConectado] = useState(false)
  const [bloqueado, definirBloqueado] = useState(false)
  const [erro, definirErro] = useState(false)
  const tentarNovamente = useRef<() => void>(() => undefined)

  useEffect(() => {
    let ativo = true
    let revalidando: Promise<void> | null = null
    let atualizarNovamente = false
    async function atualizarDados() {
      try {
        await queryClient.invalidateQueries({ queryKey: ['alcateia', usuarioId] }, { throwOnError: true })
        if (!ativo) return
        const contexto = queryClient.getQueryData<ContextoAlcateia | null>(['alcateia', usuarioId])
        if (contexto?.alcateia.id !== familiaId) {
          await queryClient.cancelQueries({ queryKey: ['dados', usuarioId, familiaId] })
          queryClient.removeQueries({ queryKey: ['dados', usuarioId, familiaId] })
          return
        }
        await revalidarDadosFamilia(usuarioId, familiaId)
        if (ativo) { definirErro(false); definirBloqueado(false) }
      } catch {
        if (ativo) definirErro(true)
      } finally {
        revalidando = null
        if (atualizarNovamente && ativo) { atualizarNovamente = false; revalidar() }
      }
    }
    function revalidar(bloquear = false) {
      if (!ativo || !navigator.onLine) return
      if (bloquear) definirBloqueado(true)
      if (revalidando) { atualizarNovamente = true; return }
      revalidando = atualizarDados()
    }
    const removerCanal = assinarAlcateia(obterSupabase(), usuarioId, familiaId, () => revalidar(), (estado) => {
      if (!ativo) return
      definirConectado(estado === 'SUBSCRIBED')
      if (estado === 'SUBSCRIBED') revalidar()
    })
    function conectar() { definirOnline(navigator.onLine); if (navigator.onLine) revalidar(true) }
    function retomar() { if (document.visibilityState === 'visible') revalidar(true) }
    tentarNovamente.current = () => revalidar(true)
    window.addEventListener('online', conectar)
    window.addEventListener('offline', conectar)
    document.addEventListener('visibilitychange', retomar)
    return () => {
      ativo = false
      window.removeEventListener('online', conectar)
      window.removeEventListener('offline', conectar)
      document.removeEventListener('visibilitychange', retomar)
      void removerCanal()
    }
  }, [usuarioId, familiaId])
  return { online, conectado, bloqueado, erro, revalidar: () => tentarNovamente.current() }
}
