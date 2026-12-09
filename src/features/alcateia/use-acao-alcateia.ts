import { useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { queryClient } from '../../shared/lib/query-client'

export function useAcaoAlcateia<Entrada, Saida>(acao: (entrada: Entrada) => Promise<Saida>, aoConcluir: (saida: Saida) => void) {
  const enviando = useRef(false)
  const mutacao = useMutation({
    mutationFn: acao,
    onSuccess: aoConcluir,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['alcateia'] }),
  })
  function executar(entrada: Entrada) {
    if (enviando.current) return
    enviando.current = true
    mutacao.mutate(entrada, { onSettled: () => { enviando.current = false } })
  }
  return { executar, pendente: mutacao.isPending, erro: mutacao.error }
}
