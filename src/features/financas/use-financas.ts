import { useRef } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { queryClient } from '../../shared/lib/query-client'
import { buscarFinancas } from './financas-repository'

export function chaveFinancas(usuario: string, familia: string) { return ['dados', usuario, familia, 'financas'] as const }
export function useFinancas(usuario: string, familia: string, mes: string) {
  return useQuery({ queryKey: [...chaveFinancas(usuario, familia), mes], queryFn: ({ signal }) => buscarFinancas(familia, mes, signal) })
}
export function useAcaoFinanceira(usuario: string, familia: string, acao: () => Promise<unknown>, concluir?: () => void) {
  const enviando = useRef(false)
  const mutacao = useMutation({ mutationFn: acao, onSuccess: () => concluir?.(), onSettled: () => queryClient.invalidateQueries({ queryKey: chaveFinancas(usuario, familia) }) })
  function executar() {
    if (enviando.current) return
    enviando.current = true
    mutacao.mutate(undefined, { onSettled: () => { enviando.current = false } })
  }
  return { executar, pendente: mutacao.isPending, erro: mutacao.error }
}
