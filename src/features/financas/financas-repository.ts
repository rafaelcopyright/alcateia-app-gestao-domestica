import { obterSupabase } from '../../shared/lib/supabase'
import type { Database } from '../../shared/lib/database.types'
import type { TransacaoFinanceira } from './financas-types'
import { validarMes, validarTransacao } from './financas-domain'
import { valorParaEdicao } from './dinheiro'

export interface Transacao extends TransacaoFinanceira { alcateiaId: string; version: number; autorId: string | null }
export type Orcamento = Database['public']['Tables']['orcamentos_mensais']['Row']
export interface DadosFinancas { transacoes: Transacao[]; orcamento: Orcamento | null }
const TAMANHO_PAGINA = 1000

function converterTransacao(registro: Database['public']['Tables']['transacoes']['Row']): Transacao {
  const entrada = validarTransacao({ tipo: registro.tipo, valor: valorParaEdicao(registro.valor_centavos), descricao: registro.descricao, categoria: registro.categoria, data: registro.data, status: registro.status })
  return { ...entrada, id: registro.id, alcateiaId: registro.alcateia_id, version: registro.version, autorId: registro.autor_id }
}
async function buscarTransacoes(familia: string, mes: string, sinal: AbortSignal): Promise<Transacao[]> {
  const ultimoDia = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0)).getUTCDate()
  const transacoes: Transacao[] = []
  for (let inicio = 0; ; inicio += TAMANHO_PAGINA) {
    const { data, error } = await obterSupabase().from('transacoes').select('*').eq('alcateia_id', familia).is('deleted_at', null)
      .gte('data', mes + '-01').lte('data', mes + '-' + ultimoDia).order('id').range(inicio, inicio + TAMANHO_PAGINA - 1).abortSignal(sinal)
    if (error) throw error
    transacoes.push(...data.map(converterTransacao))
    if (data.length < TAMANHO_PAGINA) return transacoes
  }
}
export async function buscarFinancas(familia: string, mes: string, sinal: AbortSignal): Promise<DadosFinancas> {
  validarMes(mes)
  const [transacoes, orcamento] = await Promise.all([
    buscarTransacoes(familia, mes, sinal),
    obterSupabase().from('orcamentos_mensais').select('*').eq('alcateia_id', familia).eq('mes', mes + '-01').abortSignal(sinal).maybeSingle(),
  ])
  if (orcamento.error) throw orcamento.error
  return { transacoes, orcamento: orcamento.data }
}
