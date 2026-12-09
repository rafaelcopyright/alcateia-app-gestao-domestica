import { describe, expect, it } from 'vitest'
import { interpretarQuantidade, ordenarItens, resumirCompra, validarEntradaItem } from '../../src/features/compras/compras-domain'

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

it('ordena pendentes antes de comprados com desempate estável e sem mutar entrada', () => {
  const itens = [{ id: 'b', created_at: '2026-12-09', comprado: true }, { id: 'd', created_at: '2026-12-09', comprado: false }, { id: 'c', created_at: '2026-12-09', comprado: false }]
  expect(ordenarItens(itens).map((item) => item.id)).toEqual(['c', 'd', 'b'])
  expect(itens[0]?.id).toBe('b')
  expect(resumirCompra(itens)).toEqual({ total: 3, comprados: 1, percentual: 33 })
  expect(resumirCompra([])).toEqual({ total: 0, comprados: 0, percentual: 0 })
})
