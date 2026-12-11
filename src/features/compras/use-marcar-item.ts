import { criarIdentificador } from '../../shared/lib/identificadores'
import { useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { queryClient } from '../../shared/lib/query-client'
import { exigirConexao } from '../../shared/lib/erros'
import type { ItemCompra } from './compras-repository'
import { chaveCompras } from './use-compras'
import { marcarItem } from './marcacao-service'
import { anteciparMarcacao, confirmarMarcacao, reverterMarcacaoPendente, type ItemOtimista } from './marcacao-cache'

interface Comando { anterior: ItemCompra; comprado: boolean; operacao: string }

export function useMarcarItem(usuario: string, membro: string, item: ItemCompra) {
  const enviando = useRef(false)
  const chave = [...chaveCompras(usuario, item.alcateia_id), 'itens', item.lista_id]
  const mutacao = useMutation({
    mutationFn: (comando: Comando) => marcarItem(comando.anterior, comando.comprado),
    onMutate: async (comando) => {
      exigirConexao()
      await queryClient.cancelQueries({ queryKey: chave, exact: true })
      queryClient.setQueryData<ItemOtimista[]>(chave, (itens) => itens && anteciparMarcacao(itens, comando.anterior, comando.comprado, membro, comando.operacao, new Date().toISOString()))
    },
    onSuccess: (salvo, comando) => {
      queryClient.setQueryData<ItemOtimista[]>(chave, (itens) => itens && confirmarMarcacao(itens, salvo, comando.operacao))
    },
    onError: (_erro, comando) => {
      // Um evento mais recente do servidor não pode ser apagado pelo rollback local.
      queryClient.setQueryData<ItemOtimista[]>(chave, (itens) => itens && reverterMarcacaoPendente(itens, comando.anterior, comando.operacao))
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: chave, exact: true }),
  })
  function marcar(comprado: boolean) {
    if (enviando.current) return
    enviando.current = true
    mutacao.mutate({ anterior: item, comprado, operacao: criarIdentificador() }, { onSettled: () => { enviando.current = false } })
  }
  return { marcar, pendente: mutacao.isPending, erro: mutacao.error }
}
