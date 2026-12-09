export const CATEGORIAS_FINANCEIRAS = [
  { valor: 'moradia', rotulo: 'Moradia' }, { valor: 'mercado', rotulo: 'Mercado' },
  { valor: 'contas', rotulo: 'Contas' }, { valor: 'lazer', rotulo: 'Lazer' },
  { valor: 'saude', rotulo: 'Saúde' }, { valor: 'transporte', rotulo: 'Transporte' },
  { valor: 'outros', rotulo: 'Outros' },
] as const
export type CategoriaFinanceira = typeof CATEGORIAS_FINANCEIRAS[number]['valor']
export type TipoTransacao = 'receita' | 'despesa'
export type StatusTransacao = 'pago' | 'pendente'
export type FiltroFinanceiro = 'todos' | StatusTransacao
export interface EntradaTransacao { tipo: TipoTransacao; valorCentavos: number; descricao: string; categoria: CategoriaFinanceira; data: string; status: StatusTransacao }
export interface TransacaoFinanceira extends EntradaTransacao { id: string }
export interface ResumoFinanceiro { receitas: bigint; despesas: bigint; saldo: bigint }
export type EstadoOrcamento =
  | { situacao: 'nao_definido' }
  | { situacao: 'dentro' | 'atingido' | 'excedido'; limite: bigint; restante: bigint; percentualDecimos: bigint; progresso: number }
