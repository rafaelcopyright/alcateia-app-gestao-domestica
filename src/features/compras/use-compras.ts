import { useRef } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { queryClient } from '../../shared/lib/query-client'
import { buscarItens, buscarListas } from './compras-repository'

export function chaveCompras(usuario: string, familia: string) { return ['dados', usuario, familia, 'compras'] as const }

export function useListas(usuario: string, familia: string) {
  return useQuery({ queryKey: [...chaveCompras(usuario, familia), 'listas'], queryFn: ({ signal }) => buscarListas(familia, signal) })
}

export function useItens(usuario: string, familia: string, lista: string) {
  return useQuery({ queryKey: [...chaveCompras(usuario, familia), 'itens', lista], queryFn: ({ signal }) => buscarItens(familia, lista, signal) })
}

export function useAcaoCompras<Entrada, Saida>(usuario: string, familia: string, acao: (entrada: Entrada) => Promise<Saida>, concluir: (saida: Saida) => void) {
  const enviando = useRef(false)
  const mutacao = useMutation({ mutationFn: acao, onSuccess: concluir, onSettled: () => queryClient.invalidateQueries({ queryKey: chaveCompras(usuario, familia) }) })
  function executar(entrada: Entrada) {
    if (enviando.current) return
    enviando.current = true
    mutacao.mutate(entrada, { onSettled: () => { enviando.current = false } })
  }
  return { executar, pendente: mutacao.isPending, erro: mutacao.error }
}
