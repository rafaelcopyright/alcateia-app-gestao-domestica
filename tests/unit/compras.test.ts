import { describe, expect, it } from 'vitest'
import { interpretarQuantidade, validarEntradaItem } from '../../src/features/compras/compras-domain'

describe('quantidade opcional e limites de compras', () => {
  it.each([['', null], ['  ', null], ['0,001', 0.001], ['9999,999', 9999.999], ['1.25', 1.25], [' 2 ', 2]])('aceita %s', (entrada, esperado) => {
    expect(interpretarQuantidade(String(entrada))).toBe(esperado)
  })
  it.each(['0', '-1', '10000', '1,0001', '1e2', 'NaN', 'Infinity', '1.000,25', '1,', '.5'])('rejeita %s sem arredondar', (entrada) => {
    expect(() => interpretarQuantidade(entrada)).toThrow('quantidade_invalida')
  })
  it('normaliza nome e conserva ausência de quantidade', () => {
    expect(validarEntradaItem(' Café ', '', 'mercearia')).toEqual({ nome: 'Café', quantidade: null, categoria: 'mercearia' })
  })
  it('rejeita nome vazio, longo e categoria desconhecida', () => {
    expect(() => validarEntradaItem(' ', '', 'outros')).toThrow('nome_item_invalido')
    expect(() => validarEntradaItem('a'.repeat(121), '', 'outros')).toThrow('nome_item_invalido')
    expect(() => validarEntradaItem('Café', '', 'invalida')).toThrow('categoria_invalida')
  })
})
