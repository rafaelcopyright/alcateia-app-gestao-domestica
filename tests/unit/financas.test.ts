import { describe, expect, it } from 'vitest'
import { formatarBRL, interpretarBRL, MAXIMO_CENTAVOS, valorParaEdicao } from '../../src/features/financas/dinheiro'
import { agruparTransacoes, calcularOrcamento, deslocarMes, formatarPercentual, resumirMes, validarMes, validarTransacao } from '../../src/features/financas/financas-domain'
import type { TransacaoFinanceira } from '../../src/features/financas/financas-types'

function transacao(alteracoes: Partial<TransacaoFinanceira> = {}): TransacaoFinanceira {
  return { id: '1', tipo: 'despesa', valorCentavos: 10, descricao: 'Compra', categoria: 'mercado', data: '2026-12-09', status: 'pendente', ...alteracoes }
}
describe('centavos e entrada pt-BR', () => {
  it.each([['0,10', 10], ['0,20', 20], ['1', 100], ['1,2', 120], ['1.234,56', 123456], [' 1.234 ', 123400], ['999.999.999,99', MAXIMO_CENTAVOS]])('converte %s sem ponto flutuante', (entrada, esperado) => expect(interpretarBRL(entrada)).toBe(esperado))
  it.each(['', '0', '0,00', '-1', '+1', '1,001', '1.23', '1,000.00', '1e3', 'NaN', 'Infinity', '1 000', '1.000.000.000,00', 'R$ 1,00', '1,', ',10', '12.34,56'])('recusa %s', (entrada) => expect(() => interpretarBRL(entrada)).toThrow('valor_invalido'))
  it('soma 0,10 + 0,20 exatamente e preserva centavos na edição', () => {
    expect(interpretarBRL('0,10') + interpretarBRL('0,20')).toBe(30)
    expect(valorParaEdicao(1)).toBe('0,01')
    expect(interpretarBRL(valorParaEdicao(MAXIMO_CENTAVOS))).toBe(MAXIMO_CENTAVOS)
  })
  it('formata valores além de Number.MAX_SAFE_INTEGER sem arredondar', () => {
    expect(formatarBRL(9007199254740993n)).toBe('R$ 90.071.992.547.409,93')
    expect(formatarBRL(-1n)).toBe('-R$ 0,01')
    expect(formatarBRL(0n)).toBe('R$ 0,00')
  })
})
describe('resumo mensal e filtros', () => {
  const transacoes = [
    transacao({ tipo: 'receita', valorCentavos: 10000, status: 'pago' }),
    transacao({ id: '2', tipo: 'receita', valorCentavos: 20000 }),
    transacao({ id: '3', valorCentavos: 1000, status: 'pago' }),
    transacao({ id: '4', valorCentavos: 2000 }),
    transacao({ id: '5', valorCentavos: 9000, data: '2027-01-01' }),
  ]
  it('inclui pagos e pendentes do mês e exclui mês vizinho', () => {
    expect(resumirMes(transacoes, '2026-12')).toEqual({ receitas: 30000n, despesas: 3000n, saldo: 27000n })
    expect(resumirMes([], '2026-12')).toEqual({ receitas: 0n, despesas: 0n, saldo: 0n })
  })
  it('filtra só a lista e agrupa sem perder lançamentos', () => {
    expect(agruparTransacoes(transacoes, '2026-12', 'pendente').flatMap((grupo) => grupo.transacoes).map((item) => item.id)).toEqual(['2', '4'])
    expect(agruparTransacoes(transacoes, '2026-12', 'todos').flatMap((grupo) => grupo.transacoes)).toHaveLength(4)
    expect(resumirMes(transacoes, '2026-12').saldo).toBe(27000n)
  })
  it('mantém saldo negativo e soma acima do limite seguro de Number', () => {
    expect(resumirMes([transacao()], '2026-12').saldo).toBe(-10n)
    const registros = Array.from({ length: 100000 }, (_, indice) => transacao({ id: String(indice), valorCentavos: MAXIMO_CENTAVOS }))
    expect(resumirMes(registros, '2026-12').despesas).toBe(BigInt(MAXIMO_CENTAVOS) * 100000n)
  })
  it('rejeita valores fracionários e datas de mês inválidas', () => {
    expect(() => resumirMes([transacao({ valorCentavos: 0.1 })], '2026-12')).toThrow('valor_invalido')
    expect(() => validarMes('2026-13')).toThrow('mes_invalido')
    expect(() => validarMes('2026-1')).toThrow('mes_invalido')
    expect(() => validarMes('1899-12')).toThrow('mes_invalido')
    expect(deslocarMes('2026-12', 1)).toBe('2027-01')
    expect(deslocarMes('2026-01', -1)).toBe('2025-12')
    expect(() => deslocarMes('1900-01', -1)).toThrow('mes_invalido')
  })
})
describe('orçamento', () => {
  it('distingue ausência de orçamento de consumo zero', () => {
    expect(calcularOrcamento(200n, null)).toEqual({ situacao: 'nao_definido' })
    expect(calcularOrcamento(0n, 100)).toMatchObject({ situacao: 'dentro', progresso: 0, restante: 100n })
    expect(() => calcularOrcamento(1n, 0)).toThrow('valor_invalido')
  })
  it('mostra atingido/excedido e percentual real com barra limitada', () => {
    expect(calcularOrcamento(100n, 100)).toMatchObject({ situacao: 'atingido', progresso: 100, restante: 0n })
    expect(calcularOrcamento(150n, 100)).toMatchObject({ situacao: 'excedido', percentualDecimos: 1500n, progresso: 100, restante: -50n })
    expect(formatarPercentual(1500n)).toBe('150,0%')
    expect(calcularOrcamento(1n, 3)).toMatchObject({ percentualDecimos: 333n })
  })
})
it('valida contrato de lançamento e não aceita descrição vazia', () => {
  const entrada = { tipo: 'despesa', valor: '12,34', descricao: ' Mercado ', categoria: 'mercado', data: '2026-12-09', status: 'pago' }
  expect(validarTransacao(entrada)).toEqual({ tipo: 'despesa', valorCentavos: 1234, descricao: 'Mercado', categoria: 'mercado', data: '2026-12-09', status: 'pago' })
  expect(() => validarTransacao({ ...entrada, descricao: '   ' })).toThrow('descricao_invalida')
  expect(() => validarTransacao({ ...entrada, tipo: 'transferencia' })).toThrow('tipo_financeiro_invalido')
  expect(() => validarTransacao({ ...entrada, status: 'cancelado' })).toThrow('status_financeiro_invalido')
  expect(() => validarTransacao({ ...entrada, data: '2026-02-29' })).toThrow('data_invalida')
})
