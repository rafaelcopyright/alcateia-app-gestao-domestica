import { describe, expect, it } from 'vitest'
import { anteciparMarcacao, confirmarMarcacao, reverterMarcacaoPendente } from '../../src/features/compras/marcacao-cache'
import type { ItemCompra } from '../../src/features/compras/compras-repository'

const original: ItemCompra = { id: 'item', alcateia_id: 'casa', lista_id: 'lista', nome: 'Café', quantidade: null, categoria: 'outros', comprado: false, comprado_por: null, comprado_em: null, criado_por: 'membro', criacao_hash: 'hash', deleted_at: null, created_at: '2026-12-09', updated_at: '2026-12-09', version: 1 }

describe('concorrência no cache otimista', () => {
  it('reverte apenas a operação ainda pendente e preserva outros itens', () => {
    const outro = { ...original, id: 'outro', version: 3, nome: 'Alterado por outra pessoa' }
    const cache = anteciparMarcacao([original, outro], original, true, 'membro', 'operacao1', 'agora')
    expect(cache[0]?.comprado).toBe(true)
    expect(reverterMarcacaoPendente(cache, original, 'operacao1')).toEqual([original, outro])
    expect(original.comprado).toBe(false)
  })
  it('não desfaz confirmação remota mais recente nem outra operação local', () => {
    const remoto = { ...original, version: 2, comprado: true }
    expect(reverterMarcacaoPendente([remoto], original, 'operacao1')).toEqual([remoto])
    const posterior = { ...original, operacaoOtimista: 'operacao2', comprado: true }
    expect(reverterMarcacaoPendente([posterior], original, 'operacao1')).toEqual([posterior])
  })
  it('não antecipa sobre uma versão que mudou enquanto cancelava a consulta', () => {
    const remoto = { ...original, version: 2, nome: 'Café atualizado' }
    expect(anteciparMarcacao([remoto], original, true, 'membro', 'operacao1', 'agora')).toEqual([remoto])
  })
  it('confirma a operação removendo marcador, sem substituir versão superior', () => {
    const cache = anteciparMarcacao([original], original, true, 'membro', 'operacao1', 'agora')
    const salvo = { ...original, version: 2, comprado: true }
    expect(confirmarMarcacao(cache, salvo, 'operacao1')).toEqual([salvo])
    const posterior = { ...original, version: 3, nome: 'Mudou depois' }
    expect(confirmarMarcacao([posterior], salvo, 'operacao1')).toEqual([posterior])
  })
})
