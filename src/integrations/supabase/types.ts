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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admin_invitation_audit: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          invitation_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          invitation_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          invitation_id?: string | null
        }
        Relationships: []
      }
      admin_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          attempts: number
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          last_attempt_at: string
          new_account: boolean
          provider_id: string | null
          status: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          attempts?: number
          created_at?: string
          email: string
          expires_at?: string
          id: string
          invited_by: string
          last_attempt_at?: string
          new_account?: boolean
          provider_id?: string | null
          status?: string
          token_hash: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          attempts?: number
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          last_attempt_at?: string
          new_account?: boolean
          provider_id?: string | null
          status?: string
          token_hash?: string
        }
        Relationships: []
      }
      admin_invite_mutex: {
        Row: {
          id: boolean
        }
        ComputedFields: never
        Insert: {
          id?: boolean
        }
        Update: {
          id?: boolean
        }
        Relationships: []
      }
      certificados_emitidos: {
        Row: {
          certificate_token: string
          cpf: string | null
          created_at: string
          email: string
          emitido_em: string
          emitido_por: string | null
          enviado_email_em: string | null
          erro_envio: string | null
          id: string
          inscrito_id: string
          nome: string
          pdf_path: string | null
          pdf_url: string | null
          status_envio: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          certificate_token?: string
          cpf?: string | null
          created_at?: string
          email: string
          emitido_em?: string
          emitido_por?: string | null
          enviado_email_em?: string | null
          erro_envio?: string | null
          id?: string
          inscrito_id: string
          nome: string
          pdf_path?: string | null
          pdf_url?: string | null
          status_envio?: string
          updated_at?: string
        }
        Update: {
          certificate_token?: string
          cpf?: string | null
          created_at?: string
          email?: string
          emitido_em?: string
          emitido_por?: string | null
          enviado_email_em?: string | null
          erro_envio?: string | null
          id?: string
          inscrito_id?: string
          nome?: string
          pdf_path?: string | null
          pdf_url?: string | null
          status_envio?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificados_emitidos_inscrito_id_fkey"
            columns: ["inscrito_id"]
            isOneToOne: false
            referencedRelation: "inscritos"
            referencedColumns: ["id"]
          },
        ]
      }
      certificate_templates: {
        Row: {
          created_at: string
          id: string
          nome: string
          template: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome?: string
          template: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          template?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      checkins: {
        Row: {
          checked_at: string
          checked_by: string
          edition_id: string
          id: string
          inscrito_id: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          checked_by: string
          edition_id: string
          id?: string
          inscrito_id: string
        }
        Update: {
          checked_at?: string
          checked_by?: string
          edition_id?: string
          id?: string
          inscrito_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkins_edition_id_fkey"
            columns: ["edition_id"]
            isOneToOne: false
            referencedRelation: "event_editions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkins_inscrito_id_fkey"
            columns: ["inscrito_id"]
            isOneToOne: false
            referencedRelation: "inscritos"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_acompanhamentos: {
        Row: {
          anotacao: string | null
          atualizado_por: string | null
          created_at: string
          edition_id: string
          email: string
          id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anotacao?: string | null
          atualizado_por?: string | null
          created_at?: string
          edition_id: string
          email: string
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          anotacao?: string | null
          atualizado_por?: string | null
          created_at?: string
          edition_id?: string
          email?: string
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_acompanhamentos_edition_id_fkey"
            columns: ["edition_id"]
            isOneToOne: false
            referencedRelation: "event_editions"
            referencedColumns: ["id"]
          },
        ]
      }
      cupons: {
        Row: {
          ativo: boolean
          codigo: string
          created_at: string
          desconto_percentual: number
          edition_id: string | null
          id: string
          limite_usos: number
          prelaunch_interessado_id: string | null
          tipo_ingresso: string
          usos_atuais: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          codigo: string
          created_at?: string
          desconto_percentual?: number
          edition_id?: string | null
          id?: string
          limite_usos?: number
          prelaunch_interessado_id?: string | null
          tipo_ingresso?: string
          usos_atuais?: number
        }
        Update: {
          ativo?: boolean
          codigo?: string
          created_at?: string
          desconto_percentual?: number
          edition_id?: string | null
          id?: string
          limite_usos?: number
          prelaunch_interessado_id?: string | null
          tipo_ingresso?: string
          usos_atuais?: number
        }
        Relationships: [
          {
            foreignKeyName: "cupons_edition_id_fkey"
            columns: ["edition_id"]
            isOneToOne: false
            referencedRelation: "event_editions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cupons_prelaunch_interessado_id_fkey"
            columns: ["prelaunch_interessado_id"]
            isOneToOne: true
            referencedRelation: "prelaunch_interessados"
            referencedColumns: ["id"]
          },
        ]
      }
      event_editions: {
        Row: {
          ano: number | null
          created_at: string
          edicao: number
          id: string
          nome: string
          slug: string
          status: string
        }
        ComputedFields: never
        Insert: {
          ano?: number | null
          created_at?: string
          edicao: number
          id?: string
          nome: string
          slug: string
          status?: string
        }
        Update: {
          ano?: number | null
          created_at?: string
          edicao?: number
          id?: string
          nome?: string
          slug?: string
          status?: string
        }
        Relationships: []
      }
      inscritos: {
        Row: {
          access_token: string | null
          aprovado_manual: boolean
          aprovado_por: string | null
          carteirinha_url: string | null
          cpf: string | null
          created_at: string
          cupom_codigo: string | null
          data_confirmacao_pagamento: string | null
          edition_id: string | null
          email: string
          email_enviado: boolean
          email_pagamento_enviado: boolean
          id: string
          nome: string
          nome_cracha: string | null
          perfil: Database["public"]["Enums"]["perfil_type"]
          presente: boolean
          status_pagamento: Database["public"]["Enums"]["payment_status"]
          tipo_ingresso: Database["public"]["Enums"]["ticket_type"]
          user_id: string | null
          valor: number
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          aprovado_manual?: boolean
          aprovado_por?: string | null
          carteirinha_url?: string | null
          cpf?: string | null
          created_at?: string
          cupom_codigo?: string | null
          data_confirmacao_pagamento?: string | null
          edition_id?: string | null
          email: string
          email_enviado?: boolean
          email_pagamento_enviado?: boolean
          id?: string
          nome: string
          nome_cracha?: string | null
          perfil: Database["public"]["Enums"]["perfil_type"]
          presente?: boolean
          status_pagamento?: Database["public"]["Enums"]["payment_status"]
          tipo_ingresso: Database["public"]["Enums"]["ticket_type"]
          user_id?: string | null
          valor: number
          whatsapp: string
        }
        Update: {
          access_token?: string | null
          aprovado_manual?: boolean
          aprovado_por?: string | null
          carteirinha_url?: string | null
          cpf?: string | null
          created_at?: string
          cupom_codigo?: string | null
          data_confirmacao_pagamento?: string | null
          edition_id?: string | null
          email?: string
          email_enviado?: boolean
          email_pagamento_enviado?: boolean
          id?: string
          nome?: string
          nome_cracha?: string | null
          perfil?: Database["public"]["Enums"]["perfil_type"]
          presente?: boolean
          status_pagamento?: Database["public"]["Enums"]["payment_status"]
          tipo_ingresso?: Database["public"]["Enums"]["ticket_type"]
          user_id?: string | null
          valor?: number
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "inscritos_edition_id_fkey"
            columns: ["edition_id"]
            isOneToOne: false
            referencedRelation: "event_editions"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          created_at: string
          edition_id: string | null
          email: string | null
          id: string
          inscrito_id: string | null
          nome: string
          perfil: Database["public"]["Enums"]["perfil_type"]
          status: Database["public"]["Enums"]["lead_status"]
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          edition_id?: string | null
          email?: string | null
          id?: string
          inscrito_id?: string | null
          nome: string
          perfil: Database["public"]["Enums"]["perfil_type"]
          status?: Database["public"]["Enums"]["lead_status"]
          whatsapp: string
        }
        Update: {
          created_at?: string
          edition_id?: string | null
          email?: string | null
          id?: string
          inscrito_id?: string | null
          nome?: string
          perfil?: Database["public"]["Enums"]["perfil_type"]
          status?: Database["public"]["Enums"]["lead_status"]
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_edition_id_fkey"
            columns: ["edition_id"]
            isOneToOne: false
            referencedRelation: "event_editions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_inscrito_id_fkey"
            columns: ["inscrito_id"]
            isOneToOne: false
            referencedRelation: "inscritos"
            referencedColumns: ["id"]
          },
        ]
      }
      pagamentos: {
        Row: {
          created_at: string
          id: string
          inscrito_id: string
          metodo: Database["public"]["Enums"]["payment_method"]
          motivo_recusa: string | null
          mp_updated_at: string | null
          referencia_externa: string | null
          status: Database["public"]["Enums"]["payment_status"]
          status_detail: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inscrito_id: string
          metodo: Database["public"]["Enums"]["payment_method"]
          motivo_recusa?: string | null
          mp_updated_at?: string | null
          referencia_externa?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          status_detail?: string | null
          valor: number
        }
        Update: {
          created_at?: string
          id?: string
          inscrito_id?: string
          metodo?: Database["public"]["Enums"]["payment_method"]
          motivo_recusa?: string | null
          mp_updated_at?: string | null
          referencia_externa?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          status_detail?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "pagamentos_inscrito_id_fkey"
            columns: ["inscrito_id"]
            isOneToOne: false
            referencedRelation: "inscritos"
            referencedColumns: ["id"]
          },
        ]
      }
      prelaunch_beneficio_ledger: {
        Row: {
          atribuido_em: string
          desconto_percentual: number
          edition_id: string
          id: string
          interessado_id: string
          posicao: number
        }
        ComputedFields: never
        Insert: {
          atribuido_em?: string
          desconto_percentual?: number
          edition_id: string
          id?: string
          interessado_id: string
          posicao: number
        }
        Update: {
          atribuido_em?: string
          desconto_percentual?: number
          edition_id?: string
          id?: string
          interessado_id?: string
          posicao?: number
        }
        Relationships: [
          {
            foreignKeyName: "prelaunch_beneficio_ledger_edition_id_fkey"
            columns: ["edition_id"]
            isOneToOne: false
            referencedRelation: "event_editions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prelaunch_beneficio_ledger_interessado_id_fkey"
            columns: ["interessado_id"]
            isOneToOne: true
            referencedRelation: "prelaunch_interessados"
            referencedColumns: ["id"]
          },
        ]
      }
      prelaunch_interessados: {
        Row: {
          canal: string
          cancelado_em: string | null
          cidade_uf: string | null
          comunicacoes_ativas: boolean
          consentimento: boolean
          consentimento_em: string | null
          consentimento_versao: string
          created_at: string
          edition_id: string | null
          email: string | null
          id: string
          primeiro_nome: string
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          canal: string
          cancelado_em?: string | null
          cidade_uf?: string | null
          comunicacoes_ativas?: boolean
          consentimento?: boolean
          consentimento_em?: string | null
          consentimento_versao: string
          created_at?: string
          edition_id?: string | null
          email?: string | null
          id?: string
          primeiro_nome: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          whatsapp?: string | null
        }
        Update: {
          canal?: string
          cancelado_em?: string | null
          cidade_uf?: string | null
          comunicacoes_ativas?: boolean
          consentimento?: boolean
          consentimento_em?: string | null
          consentimento_versao?: string
          created_at?: string
          edition_id?: string | null
          email?: string | null
          id?: string
          primeiro_nome?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prelaunch_interessados_edition_id_fkey"
            columns: ["edition_id"]
            isOneToOne: false
            referencedRelation: "event_editions"
            referencedColumns: ["id"]
          },
        ]
      }
      prelaunch_sugestoes: {
        Row: {
          categoria: string
          created_at: string
          edition_id: string | null
          id: string
          nome: string | null
          status: string
          sugestao: string
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string
          edition_id?: string | null
          id?: string
          nome?: string | null
          status?: string
          sugestao: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          categoria?: string
          created_at?: string
          edition_id?: string | null
          id?: string
          nome?: string | null
          status?: string
          sugestao?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prelaunch_sugestoes_edition_id_fkey"
            columns: ["edition_id"]
            isOneToOne: false
            referencedRelation: "event_editions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      registration_email_delivery: {
        Row: {
          claim: string | null
          first_attempt_at: string
          inscrito_id: string
          locked_until: string | null
          sent_at: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          claim?: string | null
          first_attempt_at?: string
          inscrito_id: string
          locked_until?: string | null
          sent_at?: string | null
          tipo: string
        }
        Update: {
          claim?: string | null
          first_attempt_at?: string
          inscrito_id?: string
          locked_until?: string | null
          sent_at?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "registration_email_delivery_inscrito_id_fkey"
            columns: ["inscrito_id"]
            isOneToOne: false
            referencedRelation: "inscritos"
            referencedColumns: ["id"]
          },
        ]
      }
      test_payment_orders: {
        Row: {
          amount_brl: number
          approved_at: string | null
          created_at: string
          currency: string
          email_error: string | null
          email_locked_until: string | null
          email_provider_id: string | null
          email_status: string
          id: string
          idempotency_key: string
          mp_init_point: string | null
          mp_payment_id: string | null
          mp_preference_id: string | null
          owner_email: string
          owner_user_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_brl?: number
          approved_at?: string | null
          created_at?: string
          currency?: string
          email_error?: string | null
          email_locked_until?: string | null
          email_provider_id?: string | null
          email_status?: string
          id?: string
          idempotency_key?: string
          mp_init_point?: string | null
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          owner_email: string
          owner_user_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_brl?: number
          approved_at?: string | null
          created_at?: string
          currency?: string
          email_error?: string | null
          email_locked_until?: string | null
          email_provider_id?: string | null
          email_status?: string
          id?: string
          idempotency_key?: string
          mp_init_point?: string | null
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          owner_email?: string
          owner_user_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_invite_account_exists: {
        Args: { p_email: string }
        Returns: boolean
      }
      admin_invite_account_pending: {
        Args: { p_email: string }
        Returns: boolean
      }
      admin_invite_command: {
        Args: { p_action: string; p_actor: string; p_data?: Json }
        Returns: Json
      }
      apply_test_payment: {
        Args: {
          p_amount: number
          p_currency: string
          p_order: string
          p_payment_id: string
          p_status: string
        }
        Returns: Json
      }
      apply_verified_mp_payment: {
        Args: {
          p_amount: number
          p_detail: string
          p_inscrito_id: string
          p_method: string
          p_payment_id: string
          p_status: string
          p_updated_at: string
        }
        Returns: Json
      }
      buscar_inscrito_checkin: { Args: { p_q: string }; Returns: Json }
      claim_registration_email: {
        Args: { p_inscrito_id: string; p_tipo: string }
        Returns: Json
      }
      claim_test_email: { Args: { p_order: string }; Returns: Json }
      confirmar_pagamento_inscrito: {
        Args: { p_inscrito_id: string }
        Returns: Json
      }
      finalize_formal_courtesy: {
        Args: { p_code: string; p_inscrito_id: string }
        Returns: undefined
      }
      finish_registration_email: {
        Args: {
          p_claim: string
          p_definitive_failure?: boolean
          p_inscrito_id: string
          p_success: boolean
          p_tipo: string
        }
        Returns: undefined
      }
      finish_test_email: {
        Args: {
          p_error: string
          p_ok: boolean
          p_order: string
          p_provider_id: string
        }
        Returns: undefined
      }
      get_inscrito_by_token: { Args: { p_token: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_cupom_uso: { Args: { cupom_id: string }; Returns: undefined }
      is_admin: { Args: { _user_id?: string }; Returns: boolean }
      is_checkin_owner: { Args: { _uid: string }; Returns: boolean }
      is_checkin_staff: { Args: { _uid: string }; Returns: boolean }
      painel_checkin: { Args: Record<PropertyKey, never>; Returns: Json }
      prelaunch_beneficio_restante: {
        Args: { p_edition_id: string }
        Returns: number
      }
      prelaunch_total_interessados: {
        Args: { p_edition_id: string }
        Returns: number
      }
      register_prelaunch_interest: {
        Args: {
          p_canal: string
          p_cidade_uf: string
          p_consentimento_versao: string
          p_edition_id: string
          p_email: string
          p_primeiro_nome: string
          p_utm_campaign: string
          p_utm_content: string
          p_utm_medium: string
          p_utm_source: string
          p_utm_term: string
          p_whatsapp: string
        }
        Returns: Json
      }
      registrar_checkin: {
        Args: { p_inscrito_id?: string; p_token?: string }
        Returns: Json
      }
      reserve_test_order: {
        Args: { p_email: string; p_user: string }
        Returns: Json
      }
      validate_cupom:
        | { Args: { p_codigo: string; p_tipo_ingresso: string }; Returns: Json }
        | {
            Args: {
              p_access_token: string
              p_codigo: string
              p_tipo_ingresso: string
            }
            Returns: Json
          }
      verificar_certificado: { Args: { p_token: string }; Returns: Json }
      verificar_certificado_oficial: {
        Args: { p_token: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user" | "recepcao"
      lead_status: "lead" | "convertido"
      payment_method: "pix" | "cartao" | "manual_admin"
      payment_status: "pendente" | "aprovado" | "cancelado"
      perfil_type:
        | "pai_cuidador"
        | "profissional_saude"
        | "educador"
        | "estudante"
      ticket_type: "estudante" | "profissional" | "vip"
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
    Enums: {
      app_role: ["admin", "user", "recepcao"],
      lead_status: ["lead", "convertido"],
      payment_method: ["pix", "cartao", "manual_admin"],
      payment_status: ["pendente", "aprovado", "cancelado"],
      perfil_type: [
        "pai_cuidador",
        "profissional_saude",
        "educador",
        "estudante",
      ],
      ticket_type: ["estudante", "profissional", "vip"],
    },
  },
} as const
