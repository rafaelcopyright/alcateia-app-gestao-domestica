export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      alcateias: {
        Row: {
          created_at: string
          criador_id: string | null
          fuso: string
          id: string
          nome: string
          status: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criador_id?: string | null
          fuso?: string
          id?: string
          nome: string
          status?: string
          updated_at?: string
          version?: number
        }
        Update: {
          created_at?: string
          criador_id?: string | null
          fuso?: string
          id?: string
          nome?: string
          status?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      conclusoes_lembrete: {
        Row: {
          alcateia_id: string
          concluido_em: string
          concluido_por: string | null
          created_at: string
          data_ocorrencia: string
          deleted_at: string | null
          id: string
          lembrete_id: string
          snapshot: NonNullable<Json>
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          alcateia_id: string
          concluido_em?: string
          concluido_por?: string | null
          created_at?: string
          data_ocorrencia: string
          deleted_at?: string | null
          id?: string
          lembrete_id: string
          snapshot: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Update: {
          alcateia_id?: string
          concluido_em?: string
          concluido_por?: string | null
          created_at?: string
          data_ocorrencia?: string
          deleted_at?: string | null
          id?: string
          lembrete_id?: string
          snapshot?: NonNullable<Json>
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "conclusoes_lembrete_alcateia_id_fkey"
            columns: ["alcateia_id"]
            isOneToOne: false
            referencedRelation: "alcateias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conclusoes_lembrete_concluido_por_alcateia_id_fkey"
            columns: ["concluido_por", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "membros_alcateia"
            referencedColumns: ["id", "alcateia_id"]
          },
          {
            foreignKeyName: "conclusoes_lembrete_lembrete_id_alcateia_id_fkey"
            columns: ["lembrete_id", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "lembretes"
            referencedColumns: ["id", "alcateia_id"]
          },
        ]
      }
      itens_compra: {
        Row: {
          alcateia_id: string
          categoria: string
          comprado: boolean
          comprado_em: string | null
          comprado_por: string | null
          created_at: string
          criacao_hash: string
          criado_por: string | null
          deleted_at: string | null
          id: string
          lista_id: string
          nome: string
          quantidade: number | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          alcateia_id: string
          categoria: string
          comprado?: boolean
          comprado_em?: string | null
          comprado_por?: string | null
          created_at?: string
          criacao_hash: string
          criado_por?: string | null
          deleted_at?: string | null
          id: string
          lista_id: string
          nome: string
          quantidade?: number | null
          updated_at?: string
          version?: number
        }
        Update: {
          alcateia_id?: string
          categoria?: string
          comprado?: boolean
          comprado_em?: string | null
          comprado_por?: string | null
          created_at?: string
          criacao_hash?: string
          criado_por?: string | null
          deleted_at?: string | null
          id?: string
          lista_id?: string
          nome?: string
          quantidade?: number | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "itens_compra_alcateia_id_fkey"
            columns: ["alcateia_id"]
            isOneToOne: false
            referencedRelation: "alcateias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "itens_compra_comprado_por_alcateia_id_fkey"
            columns: ["comprado_por", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "membros_alcateia"
            referencedColumns: ["id", "alcateia_id"]
          },
          {
            foreignKeyName: "itens_compra_criado_por_alcateia_id_fkey"
            columns: ["criado_por", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "membros_alcateia"
            referencedColumns: ["id", "alcateia_id"]
          },
          {
            foreignKeyName: "itens_compra_lista_id_alcateia_id_fkey"
            columns: ["lista_id", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "listas_compras"
            referencedColumns: ["id", "alcateia_id"]
          },
        ]
      }
      lembretes: {
        Row: {
          alcateia_id: string
          created_at: string
          criacao_hash: string
          criado_por: string | null
          deleted_at: string | null
          encerrado_em: string | null
          id: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          alcateia_id: string
          created_at?: string
          criacao_hash: string
          criado_por?: string | null
          deleted_at?: string | null
          encerrado_em?: string | null
          id: string
          updated_at?: string
          version?: number
        }
        Update: {
          alcateia_id?: string
          created_at?: string
          criacao_hash?: string
          criado_por?: string | null
          deleted_at?: string | null
          encerrado_em?: string | null
          id?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "lembretes_alcateia_id_fkey"
            columns: ["alcateia_id"]
            isOneToOne: false
            referencedRelation: "alcateias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lembretes_criado_por_alcateia_id_fkey"
            columns: ["criado_por", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "membros_alcateia"
            referencedColumns: ["id", "alcateia_id"]
          },
        ]
      }
      listas_compras: {
        Row: {
          alcateia_id: string
          created_at: string
          criacao_hash: string | null
          criado_por: string | null
          deleted_at: string | null
          id: string
          nome: string
          nome_normalizado: string | null
          principal: boolean
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          alcateia_id: string
          created_at?: string
          criacao_hash?: string | null
          criado_por?: string | null
          deleted_at?: string | null
          id?: string
          nome: string
          nome_normalizado?: never
          principal?: boolean
          updated_at?: string
          version?: number
        }
        Update: {
          alcateia_id?: string
          created_at?: string
          criacao_hash?: string | null
          criado_por?: string | null
          deleted_at?: string | null
          id?: string
          nome?: string
          nome_normalizado?: never
          principal?: boolean
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "listas_autor_familia"
            columns: ["criado_por", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "membros_alcateia"
            referencedColumns: ["id", "alcateia_id"]
          },
          {
            foreignKeyName: "listas_compras_alcateia_id_fkey"
            columns: ["alcateia_id"]
            isOneToOne: false
            referencedRelation: "alcateias"
            referencedColumns: ["id"]
          },
        ]
      }
      membros_alcateia: {
        Row: {
          alcateia_id: string
          apelido: string
          created_at: string
          id: string
          papel: string
          removido_at: string | null
          updated_at: string
          usuario_id: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          alcateia_id: string
          apelido: string
          created_at?: string
          id?: string
          papel?: string
          removido_at?: string | null
          updated_at?: string
          usuario_id?: string | null
          version?: number
        }
        Update: {
          alcateia_id?: string
          apelido?: string
          created_at?: string
          id?: string
          papel?: string
          removido_at?: string | null
          updated_at?: string
          usuario_id?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "membros_alcateia_alcateia_id_fkey"
            columns: ["alcateia_id"]
            isOneToOne: false
            referencedRelation: "alcateias"
            referencedColumns: ["id"]
          },
        ]
      }
      orcamentos_mensais: {
        Row: {
          alcateia_id: string
          alterado_por: string | null
          created_at: string
          criado_por: string | null
          id: string
          limite_centavos: number | null
          mes: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          alcateia_id: string
          alterado_por?: string | null
          created_at?: string
          criado_por?: string | null
          id?: string
          limite_centavos?: number | null
          mes: string
          updated_at?: string
          version?: number
        }
        Update: {
          alcateia_id?: string
          alterado_por?: string | null
          created_at?: string
          criado_por?: string | null
          id?: string
          limite_centavos?: number | null
          mes?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "orcamentos_mensais_alcateia_id_fkey"
            columns: ["alcateia_id"]
            isOneToOne: false
            referencedRelation: "alcateias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_mensais_alterado_por_alcateia_id_fkey"
            columns: ["alterado_por", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "membros_alcateia"
            referencedColumns: ["id", "alcateia_id"]
          },
          {
            foreignKeyName: "orcamentos_mensais_criado_por_alcateia_id_fkey"
            columns: ["criado_por", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "membros_alcateia"
            referencedColumns: ["id", "alcateia_id"]
          },
        ]
      }
      perfis: {
        Row: {
          apelido: string
          created_at: string
          updated_at: string
          usuario_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          apelido: string
          created_at?: string
          updated_at?: string
          usuario_id: string
          version?: number
        }
        Update: {
          apelido?: string
          created_at?: string
          updated_at?: string
          usuario_id?: string
          version?: number
        }
        Relationships: []
      }
      transacoes: {
        Row: {
          alcateia_id: string
          autor_id: string | null
          categoria: string
          created_at: string
          criacao_hash: string
          data: string
          deleted_at: string | null
          descricao: string
          id: string
          status: string
          tipo: string
          updated_at: string
          valor_centavos: number
          version: number
        }
        ComputedFields: never
        Insert: {
          alcateia_id: string
          autor_id?: string | null
          categoria: string
          created_at?: string
          criacao_hash: string
          data: string
          deleted_at?: string | null
          descricao: string
          id: string
          status: string
          tipo: string
          updated_at?: string
          valor_centavos: number
          version?: number
        }
        Update: {
          alcateia_id?: string
          autor_id?: string | null
          categoria?: string
          created_at?: string
          criacao_hash?: string
          data?: string
          deleted_at?: string | null
          descricao?: string
          id?: string
          status?: string
          tipo?: string
          updated_at?: string
          valor_centavos?: number
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "transacoes_alcateia_id_fkey"
            columns: ["alcateia_id"]
            isOneToOne: false
            referencedRelation: "alcateias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transacoes_autor_id_alcateia_id_fkey"
            columns: ["autor_id", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "membros_alcateia"
            referencedColumns: ["id", "alcateia_id"]
          },
        ]
      }
      versoes_lembrete: {
        Row: {
          alcateia_id: string
          created_at: string
          data_ancora: string
          fuso: string
          hora: string | null
          id: string
          lembrete_id: string
          recorrencia: string
          responsavel_id: string | null
          substituida_em: string | null
          titulo: string
          updated_at: string
          version: number
          vigencia_fim: string | null
          vigencia_inicio: string
        }
        ComputedFields: never
        Insert: {
          alcateia_id: string
          created_at?: string
          data_ancora: string
          fuso: string
          hora?: string | null
          id?: string
          lembrete_id: string
          recorrencia: string
          responsavel_id?: string | null
          substituida_em?: string | null
          titulo: string
          updated_at?: string
          version?: number
          vigencia_fim?: string | null
          vigencia_inicio: string
        }
        Update: {
          alcateia_id?: string
          created_at?: string
          data_ancora?: string
          fuso?: string
          hora?: string | null
          id?: string
          lembrete_id?: string
          recorrencia?: string
          responsavel_id?: string | null
          substituida_em?: string | null
          titulo?: string
          updated_at?: string
          version?: number
          vigencia_fim?: string | null
          vigencia_inicio?: string
        }
        Relationships: [
          {
            foreignKeyName: "versoes_lembrete_alcateia_id_fkey"
            columns: ["alcateia_id"]
            isOneToOne: false
            referencedRelation: "alcateias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "versoes_lembrete_lembrete_id_alcateia_id_fkey"
            columns: ["lembrete_id", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "lembretes"
            referencedColumns: ["id", "alcateia_id"]
          },
          {
            foreignKeyName: "versoes_lembrete_responsavel_id_alcateia_id_fkey"
            columns: ["responsavel_id", "alcateia_id"]
            isOneToOne: false
            referencedRelation: "membros_alcateia"
            referencedColumns: ["id", "alcateia_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      adicionar_item: {
        Args: {
          categoria_informada?: string
          familia: string
          item: string
          lista: string
          nome_informado: string
          quantidade_informada?: number
        }
        Returns: {
          alcateia_id: string
          categoria: string
          comprado: boolean
          comprado_em: string | null
          comprado_por: string | null
          created_at: string
          criacao_hash: string
          criado_por: string | null
          deleted_at: string | null
          id: string
          lista_id: string
          nome: string
          quantidade: number | null
          updated_at: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "itens_compra"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      alterar_papel: {
        Args: {
          familia: string
          membro_id: string
          novo_papel: string
          versao_esperada: number
        }
        Returns: undefined
      }
      autorizar_tentativa_exclusao: {
        Args: { identidade: string; sessao: string }
        Returns: boolean
      }
      concluir_ocorrencia: {
        Args: {
          data_informada: string
          familia: string
          lembrete: string
          versao_serie: number
        }
        Returns: {
          alcateia_id: string
          concluido_em: string
          concluido_por: string | null
          created_at: string
          data_ocorrencia: string
          deleted_at: string | null
          id: string
          lembrete_id: string
          snapshot: NonNullable<Json>
          updated_at: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "conclusoes_lembrete"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      configurar_alcateia: {
        Args: {
          familia: string
          fuso_informado: string
          nome_informado: string
          versao_esperada: number
        }
        Returns: undefined
      }
      consultar_exclusao: {
        Args: {
          chave_operacao: string
          familia: string
          identidade: string
          tipo_informado: string
        }
        Returns: string
      }
      criar_alcateia: {
        Args: {
          apelido_informado: string
          chave_operacao: string
          nome_informado: string
        }
        Returns: Json
      }
      criar_lembrete: {
        Args: {
          data_ancora_informada: string
          familia: string
          hora_informada?: string
          lembrete: string
          recorrencia_informada: string
          responsavel_informado?: string
          titulo_informado: string
        }
        Returns: {
          alcateia_id: string
          created_at: string
          criacao_hash: string
          criado_por: string | null
          deleted_at: string | null
          encerrado_em: string | null
          id: string
          updated_at: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "lembretes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      criar_lista: {
        Args: { familia: string; lista: string; nome_informado: string }
        Returns: {
          alcateia_id: string
          created_at: string
          criacao_hash: string | null
          criado_por: string | null
          deleted_at: string | null
          id: string
          nome: string
          nome_normalizado: string | null
          principal: boolean
          updated_at: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "listas_compras"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      criar_transacao: {
        Args: {
          categoria_informada: string
          data_informada: string
          descricao_informada: string
          familia: string
          status_informado: string
          tipo_informado: string
          transacao: string
          valor_informado: number
        }
        Returns: {
          alcateia_id: string
          autor_id: string | null
          categoria: string
          created_at: string
          criacao_hash: string
          data: string
          deleted_at: string | null
          descricao: string
          id: string
          status: string
          tipo: string
          updated_at: string
          valor_centavos: number
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "transacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      definir_orcamento: {
        Args: {
          familia: string
          limite_informado?: number
          mes_informado: string
          versao_esperada?: number
        }
        Returns: {
          alcateia_id: string
          alterado_por: string | null
          created_at: string
          criado_por: string | null
          id: string
          limite_centavos: number | null
          mes: string
          updated_at: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "orcamentos_mensais"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      editar_item: {
        Args: {
          categoria_informada?: string
          familia: string
          item: string
          lista: string
          nome_informado: string
          quantidade_informada?: number
          versao_esperada?: number
        }
        Returns: {
          alcateia_id: string
          categoria: string
          comprado: boolean
          comprado_em: string | null
          comprado_por: string | null
          created_at: string
          criacao_hash: string
          criado_por: string | null
          deleted_at: string | null
          id: string
          lista_id: string
          nome: string
          quantidade: number | null
          updated_at: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "itens_compra"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      editar_lembrete: {
        Args: {
          data_ancora_informada: string
          data_corte: string
          familia: string
          hora_informada?: string
          lembrete: string
          recorrencia_informada: string
          responsavel_informado?: string
          titulo_informado: string
          versao_esperada: number
        }
        Returns: {
          alcateia_id: string
          created_at: string
          criacao_hash: string
          criado_por: string | null
          deleted_at: string | null
          encerrado_em: string | null
          id: string
          updated_at: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "lembretes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      editar_transacao: {
        Args: {
          categoria_informada: string
          data_informada: string
          descricao_informada: string
          familia: string
          status_informado: string
          tipo_informado: string
          transacao: string
          valor_informado: number
          versao_esperada: number
        }
        Returns: {
          alcateia_id: string
          autor_id: string | null
          categoria: string
          created_at: string
          criacao_hash: string
          data: string
          deleted_at: string | null
          descricao: string
          id: string
          status: string
          tipo: string
          updated_at: string
          valor_centavos: number
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "transacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      encerrar_lembrete: {
        Args: {
          data_final: string
          familia: string
          lembrete: string
          versao_esperada: number
        }
        Returns: undefined
      }
      trocar_casa_individual: {
        Args: { identidade: string; familia: string; chave_operacao: string; sessao: string; confirmacao: string; codigo: string }
        Returns: string
      }
      validar_convite: { Args: { codigo_informado: string }; Returns: Json }
      entrar_com_convite: {
        Args: {
          apelido_informado: string
          chave_operacao: string
          codigo_informado: string
        }
        Returns: Json
      }
      excluir_item: {
        Args: {
          familia: string
          item: string
          lista: string
          versao_esperada: number
        }
        Returns: undefined
      }
      excluir_lembrete: {
        Args: { familia: string; lembrete: string; versao_esperada: number }
        Returns: undefined
      }
      excluir_lista: {
        Args: { familia: string; lista: string; versao_esperada: number }
        Returns: undefined
      }
      excluir_transacao: {
        Args: { familia: string; transacao: string; versao_esperada: number }
        Returns: undefined
      }
      exportar_dados: { Args: Record<PropertyKey, never>; Returns: Json }
      fixar_lista: {
        Args: { familia: string; lista: string; versao_esperada: number }
        Returns: undefined
      }
      gerar_convite: {
        Args: { convite_anterior?: string; familia: string }
        Returns: Json
      }
      limpar_comprados: {
        Args: { familia: string; lista: string; observados: Json }
        Returns: Json
      }
      marcar_item: {
        Args: {
          comprado_informado: boolean
          familia: string
          item: string
          lista: string
          versao_esperada: number
        }
        Returns: {
          alcateia_id: string
          categoria: string
          comprado: boolean
          comprado_em: string | null
          comprado_por: string | null
          created_at: string
          criacao_hash: string
          criado_por: string | null
          deleted_at: string | null
          id: string
          lista_id: string
          nome: string
          quantidade: number | null
          updated_at: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "itens_compra"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      marcar_transacao: {
        Args: {
          familia: string
          status_informado: string
          transacao: string
          versao_esperada: number
        }
        Returns: {
          alcateia_id: string
          autor_id: string | null
          categoria: string
          created_at: string
          criacao_hash: string
          data: string
          deleted_at: string | null
          descricao: string
          id: string
          status: string
          tipo: string
          updated_at: string
          valor_centavos: number
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "transacoes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      processar_exclusao: {
        Args: {
          chave_operacao: string
          confirmacao: string
          familia: string
          identidade: string
          sessao: string
          tipo_informado: string
        }
        Returns: string
      }
      reabrir_ocorrencia: {
        Args: {
          data_informada: string
          familia: string
          lembrete: string
          versao_conclusao: number
        }
        Returns: undefined
      }
      remover_membro: {
        Args: { familia: string; membro_id: string; versao_esperada: number }
        Returns: undefined
      }
      renomear_lista: {
        Args: {
          familia: string
          lista: string
          nome_informado: string
          versao_esperada: number
        }
        Returns: {
          alcateia_id: string
          created_at: string
          criacao_hash: string | null
          criado_por: string | null
          deleted_at: string | null
          id: string
          nome: string
          nome_normalizado: string | null
          principal: boolean
          updated_at: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "listas_compras"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      restaurar_comprados: {
        Args: { familia: string; lista: string; observados: Json }
        Returns: Json
      }
      revogar_convite: {
        Args: { convite_id: string; familia: string }
        Returns: undefined
      }
      salvar_perfil: {
        Args: { apelido_informado: string }
        Returns: {
          apelido: string
          created_at: string
          updated_at: string
          usuario_id: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "perfis"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
