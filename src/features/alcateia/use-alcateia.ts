import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAutenticacao } from '../auth/auth-context'
import { queryClient } from '../../shared/lib/query-client'
import { buscarAlcateia } from './alcateia-repository'

export function useAlcateia() {
  const { sessao } = useAutenticacao()
  const usuarioId = sessao?.user.id
  const anterior = useRef<string | undefined>(undefined)
  const consulta = useQuery({
    queryKey: ['alcateia', usuarioId],
    queryFn: ({ signal }) => {
      if (!usuarioId) throw new Error('nao_autenticado')
      return buscarAlcateia(usuarioId, signal)
    },
    enabled: Boolean(usuarioId),
    refetchInterval: 30_000,
  })
  const familiaId = consulta.data?.alcateia.id
  useEffect(() => {
    if (anterior.current && anterior.current !== familiaId) {
      void queryClient.cancelQueries({ queryKey: ['dados', usuarioId, anterior.current] })
      queryClient.removeQueries({ queryKey: ['dados', usuarioId, anterior.current] })
    }
    anterior.current = familiaId
  }, [familiaId, usuarioId])
  return consulta
}
