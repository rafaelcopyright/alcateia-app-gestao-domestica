import { dataCivil } from '../../shared/lib/datas'
import { CATEGORIAS_FINANCEIRAS } from './financas-types'
import type { EntradaTransacao, EstadoOrcamento, FiltroFinanceiro, ResumoFinanceiro, TransacaoFinanceira } from './financas-types'
import { interpretarBRL, validarCentavos } from './dinheiro'

export const MAXIMO_DESCRICAO_FINANCEIRA = 200
const DECIMOS_EM_CEM_PORCENTO = 1000n
const DECIMOS_POR_PORCENTO = 10n

export function validarMes(mes: string): string {
  if (!/^\d{4}-\d{2}$/.test(mes)) throw new Error('mes_invalido')
  try { dataCivil(mes + '-01') } catch { throw new Error('mes_invalido') }
  return mes
}
export function deslocarMes(mes: string, deslocamento: number): string {
  validarMes(mes)
  if (!Number.isInteger(deslocamento)) throw new Error('mes_invalido')
  const indice = Number(mes.slice(0, 4)) * 12 + Number(mes.slice(5, 7)) - 1 + deslocamento
  return validarMes(`${Math.floor(indice / 12).toString().padStart(4, '0')}-${(indice % 12 + 1).toString().padStart(2, '0')}`)
}
export function validarTransacao(entrada: { tipo: string; valor: string; descricao: string; categoria: string; data: string; status: string }): EntradaTransacao {
  if (entrada.tipo !== 'receita' && entrada.tipo !== 'despesa') throw new Error('tipo_financeiro_invalido')
  if (entrada.status !== 'pago' && entrada.status !== 'pendente') throw new Error('status_financeiro_invalido')
  const categoria = CATEGORIAS_FINANCEIRAS.find((item) => item.valor === entrada.categoria)?.valor
  if (!categoria) throw new Error('categoria_invalida')
  const descricao = entrada.descricao.trim()
  if (!descricao || descricao.length > MAXIMO_DESCRICAO_FINANCEIRA) throw new Error('descricao_invalida')
  return { tipo: entrada.tipo, valorCentavos: interpretarBRL(entrada.valor), descricao, categoria, data: dataCivil(entrada.data), status: entrada.status }
}
export function transacoesDoMes<Transacao extends TransacaoFinanceira>(transacoes: Transacao[], mes: string): Transacao[] {
  validarMes(mes)
  return transacoes.filter((transacao) => transacao.data.slice(0, 7) === mes)
}
export function resumirMes(transacoes: TransacaoFinanceira[], mes: string): ResumoFinanceiro {
  let receitas = 0n
  let despesas = 0n
  for (const transacao of transacoesDoMes(transacoes, mes)) {
    const valor = BigInt(validarCentavos(transacao.valorCentavos))
    if (transacao.tipo === 'receita') receitas += valor
    else despesas += valor
  }
  return { receitas, despesas, saldo: receitas - despesas }
}
export function agruparTransacoes<Transacao extends TransacaoFinanceira>(transacoes: Transacao[], mes: string, filtro: FiltroFinanceiro) {
  const visiveis = transacoesDoMes(transacoes, mes).filter((transacao) => filtro === 'todos' || transacao.status === filtro)
  return CATEGORIAS_FINANCEIRAS.map((categoria) => ({
    ...categoria,
    transacoes: visiveis.filter((transacao) => transacao.categoria === categoria.valor).sort((a, b) => b.data.localeCompare(a.data) || a.id.localeCompare(b.id)),
  })).filter((grupo) => grupo.transacoes.length > 0)
}
export function calcularOrcamento(despesas: bigint, limiteCentavos: number | null): EstadoOrcamento {
  if (limiteCentavos === null) return { situacao: 'nao_definido' }
  const limite = BigInt(validarCentavos(limiteCentavos))
  if (despesas < 0n) throw new Error('valor_invalido')
  const percentualDecimos = (despesas * DECIMOS_EM_CEM_PORCENTO + limite / 2n) / limite
  return { situacao: despesas > limite ? 'excedido' : despesas === limite ? 'atingido' : 'dentro', limite, restante: limite - despesas, percentualDecimos, progresso: Number(percentualDecimos > DECIMOS_EM_CEM_PORCENTO ? DECIMOS_EM_CEM_PORCENTO : percentualDecimos) / Number(DECIMOS_POR_PORCENTO) }
}
export function formatarPercentual(decimos: bigint): string {
  return `${new Intl.NumberFormat('pt-BR').format(decimos / DECIMOS_POR_PORCENTO)},${decimos % DECIMOS_POR_PORCENTO}%`
}
