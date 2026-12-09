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
      configurar_alcateia: {
        Args: {
          familia: string
          fuso_informado: string
          nome_informado: string
          versao_esperada: number
        }
        Returns: undefined
      }
      criar_alcateia: {
        Args: {
          apelido_informado: string
          chave_operacao: string
          nome_informado: string
        }
        Returns: Json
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
      excluir_lista: {
        Args: { familia: string; lista: string; versao_esperada: number }
        Returns: undefined
      }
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
