import { queryClient } from './query-client'

export async function revalidarDadosFamilia(usuarioId: string, familiaId: string): Promise<void> {
  const queryKey = ['dados', usuarioId, familiaId]
  // Invalidação sozinha reaproveita a primeira leitura em andamento, mesmo que ela anteceda o evento.
  await queryClient.cancelQueries({ queryKey })
  await queryClient.invalidateQueries({ queryKey }, { throwOnError: true })
}
