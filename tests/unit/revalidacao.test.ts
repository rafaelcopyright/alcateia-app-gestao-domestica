import { afterEach, expect, it } from 'vitest'
import { QueryObserver } from '@tanstack/react-query'
import { queryClient } from '../../src/shared/lib/query-client'
import { revalidarDadosFamilia } from '../../src/shared/lib/revalidar-dados'

afterEach(() => queryClient.clear())
it('não aceita snapshot inicial anterior ao evento de alteração', async () => {
  const chave = ['dados', 'usuario', 'familia', 'agenda']
  let liberarLeituraAntiga: (valor: string[]) => void = () => undefined
  const leituraAntiga = new Promise<string[]>((resolver) => { liberarLeituraAntiga = resolver })
  let leituras = 0
  const observador = new QueryObserver(queryClient, { queryKey: chave, queryFn: async ({ signal }) => {
    leituras += 1
    if (leituras > 1) return ['lembrete novo']
    const dados = await leituraAntiga
    signal.throwIfAborted()
    return dados
  } })
  const remover = observador.subscribe(() => undefined)
  try {
    const revalidacao = revalidarDadosFamilia('usuario', 'familia')
    liberarLeituraAntiga([])
    await revalidacao
    expect(queryClient.getQueryData(chave)).toEqual(['lembrete novo'])
  } finally { remover() }
})
