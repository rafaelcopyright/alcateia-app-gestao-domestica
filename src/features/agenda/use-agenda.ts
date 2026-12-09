import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { queryClient } from '../../shared/lib/query-client'
import { buscarAgenda } from './agenda-repository'

export function chaveAgenda(usuario: string, familia: string) { return ['dados', usuario, familia, 'agenda'] as const }
export function useAgenda(usuario: string, familia: string) {
  return useQuery({ queryKey: chaveAgenda(usuario, familia), queryFn: ({ signal }) => buscarAgenda(familia, signal) })
}
export function useAcaoAgenda<Entrada>(usuario: string, familia: string, acao: (entrada: Entrada) => Promise<unknown>, concluir?: () => void) {
  const enviando = useRef(false)
  const mutacao = useMutation({ mutationFn: acao, onSuccess: () => concluir?.(), onSettled: () => queryClient.invalidateQueries({ queryKey: chaveAgenda(usuario, familia) }) })
  function executar(entrada: Entrada) {
    if (enviando.current) return
    enviando.current = true
    mutacao.mutate(entrada, { onSettled: () => { enviando.current = false } })
  }
  return { executar, pendente: mutacao.isPending, erro: mutacao.error }
}
export function useInstanteAgenda() {
  const [instante, definirInstante] = useState(() => new Date())
  useEffect(() => {
    const atualizar = () => definirInstante(new Date())
    const intervalo = window.setInterval(atualizar, 60_000)
    document.addEventListener('visibilitychange', atualizar)
    return () => { clearInterval(intervalo); document.removeEventListener('visibilitychange', atualizar) }
  }, [])
  return instante
}
