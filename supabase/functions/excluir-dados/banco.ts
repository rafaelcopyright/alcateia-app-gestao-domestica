import type { Database } from '../../../src/shared/lib/database.types.ts'

type Funcoes = Database['public']['Functions']
// O gerador PostgreSQL não representa NULL em argumentos UUID de funções.
type ComFamiliaNula<Funcao extends { Args: object }> = Omit<Funcao, 'Args'> & {
  Args: Omit<Funcao['Args'], 'familia'> & { familia: string | null }
}
export type BancoExclusao = Omit<Database, 'public'> & {
  public: Omit<Database['public'], 'Functions'> & {
    Functions: Omit<Funcoes, 'consultar_exclusao' | 'processar_exclusao'> & {
      consultar_exclusao: ComFamiliaNula<Funcoes['consultar_exclusao']>
      processar_exclusao: ComFamiliaNula<Funcoes['processar_exclusao']>
    }
  }
}
