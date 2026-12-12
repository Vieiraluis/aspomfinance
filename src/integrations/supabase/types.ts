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
      accounts: {
        Row: {
          amount: number
          bank_account_id: string | null
          billing_slip_url: string | null
          category: string
          code: string | null
          created_at: string
          description: string
          discount_amount: number
          document_number: string | null
          due_date: string
          id: string
          installment_number: number | null
          interest_amount: number
          notes: string | null
          paid_at: string | null
          parent_id: string | null
          payment_receipt_url: string | null
          payment_terms: string | null
          status: string
          supplier_id: string | null
          supplier_name: string | null
          total_installments: number | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bank_account_id?: string | null
          billing_slip_url?: string | null
          category: string
          code?: string | null
          created_at?: string
          description: string
          discount_amount?: number
          document_number?: string | null
          due_date: string
          id?: string
          installment_number?: number | null
          interest_amount?: number
          notes?: string | null
          paid_at?: string | null
          parent_id?: string | null
          payment_receipt_url?: string | null
          payment_terms?: string | null
          status?: string
          supplier_id?: string | null
          supplier_name?: string | null
          total_installments?: number | null
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          bank_account_id?: string | null
          billing_slip_url?: string | null
          category?: string
          code?: string | null
          created_at?: string
          description?: string
          discount_amount?: number
          document_number?: string | null
          due_date?: string
          id?: string
          installment_number?: number | null
          interest_amount?: number
          notes?: string | null
          paid_at?: string | null
          parent_id?: string | null
          payment_receipt_url?: string | null
          payment_terms?: string | null
          status?: string
          supplier_id?: string | null
          supplier_name?: string | null
          total_installments?: number | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounts_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      asaas_charges: {
        Row: {
          account_id: string | null
          account_ids: string[]
          asaas_customer_id: string | null
          asaas_payment_id: string
          bank_slip_url: string | null
          billing_type: string
          created_at: string
          description: string | null
          due_date: string
          id: string
          identification_field: string | null
          invoice_url: string | null
          last_event: string | null
          mensalidade_id: string | null
          net_value: number | null
          payment_date: string | null
          pix_payload: string | null
          pix_qr_image: string | null
          raw: Json | null
          status: string
          updated_at: string
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          account_ids?: string[]
          asaas_customer_id?: string | null
          asaas_payment_id: string
          bank_slip_url?: string | null
          billing_type?: string
          created_at?: string
          description?: string | null
          due_date: string
          id?: string
          identification_field?: string | null
          invoice_url?: string | null
          last_event?: string | null
          mensalidade_id?: string | null
          net_value?: number | null
          payment_date?: string | null
          pix_payload?: string | null
          pix_qr_image?: string | null
          raw?: Json | null
          status?: string
          updated_at?: string
          user_id: string
          value: number
        }
        Update: {
          account_id?: string | null
          account_ids?: string[]
          asaas_customer_id?: string | null
          asaas_payment_id?: string
          bank_slip_url?: string | null
          billing_type?: string
          created_at?: string
          description?: string | null
          due_date?: string
          id?: string
          identification_field?: string | null
          invoice_url?: string | null
          last_event?: string | null
          mensalidade_id?: string | null
          net_value?: number | null
          payment_date?: string | null
          pix_payload?: string | null
          pix_qr_image?: string | null
          raw?: Json | null
          status?: string
          updated_at?: string
          user_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "asaas_charges_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asaas_charges_mensalidade_id_fkey"
            columns: ["mensalidade_id"]
            isOneToOne: false
            referencedRelation: "mensalidades"
            referencedColumns: ["id"]
          },
        ]
      }
      associados: {
        Row: {
          agencia: string | null
          banco: string | null
          conta: string | null
          cpf: string | null
          created_at: string
          data_adesao: string | null
          dia_vencimento: number
          email: string | null
          endereco_bairro: string | null
          endereco_cep: string | null
          endereco_cidade: string | null
          endereco_complemento: string | null
          endereco_estado: string | null
          endereco_numero: string | null
          endereco_rua: string | null
          id: string
          identidade: string | null
          matricula_associacao: string | null
          nome: string
          observacoes: string | null
          photo_url: string | null
          pix_chave: string | null
          posto_graduacao: string | null
          rg_pmerj: string | null
          status: string
          telefone: string | null
          updated_at: string
          user_id: string
          valor_mensalidade: number
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          banco?: string | null
          conta?: string | null
          cpf?: string | null
          created_at?: string
          data_adesao?: string | null
          dia_vencimento?: number
          email?: string | null
          endereco_bairro?: string | null
          endereco_cep?: string | null
          endereco_cidade?: string | null
          endereco_complemento?: string | null
          endereco_estado?: string | null
          endereco_numero?: string | null
          endereco_rua?: string | null
          id?: string
          identidade?: string | null
          matricula_associacao?: string | null
          nome: string
          observacoes?: string | null
          photo_url?: string | null
          pix_chave?: string | null
          posto_graduacao?: string | null
          rg_pmerj?: string | null
          status?: string
          telefone?: string | null
          updated_at?: string
          user_id: string
          valor_mensalidade?: number
        }
        Update: {
          agencia?: string | null
          banco?: string | null
          conta?: string | null
          cpf?: string | null
          created_at?: string
          data_adesao?: string | null
          dia_vencimento?: number
          email?: string | null
          endereco_bairro?: string | null
          endereco_cep?: string | null
          endereco_cidade?: string | null
          endereco_complemento?: string | null
          endereco_estado?: string | null
          endereco_numero?: string | null
          endereco_rua?: string | null
          id?: string
          identidade?: string | null
          matricula_associacao?: string | null
          nome?: string
          observacoes?: string | null
          photo_url?: string | null
          pix_chave?: string | null
          posto_graduacao?: string | null
          rg_pmerj?: string | null
          status?: string
          telefone?: string | null
          updated_at?: string
          user_id?: string
          valor_mensalidade?: number
        }
        Relationships: []
      }
      bank_accounts: {
        Row: {
          account_number: string | null
          agency: string | null
          bank_name: string | null
          created_at: string
          current_balance: number
          id: string
          initial_balance: number
          is_active: boolean
          name: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          agency?: string | null
          bank_name?: string | null
          created_at?: string
          current_balance?: number
          id?: string
          initial_balance?: number
          is_active?: boolean
          name: string
          type: string
          user_id: string
        }
        Update: {
          account_number?: string | null
          agency?: string | null
          bank_name?: string | null
          created_at?: string
          current_balance?: number
          id?: string
          initial_balance?: number
          is_active?: boolean
          name?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      employee_absences: {
        Row: {
          absence_type: string
          certificate_url: string | null
          cid_code: string | null
          created_at: string
          employee_id: string
          end_date: string | null
          id: string
          notes: string | null
          reason: string | null
          start_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          absence_type?: string
          certificate_url?: string | null
          cid_code?: string | null
          created_at?: string
          employee_id: string
          end_date?: string | null
          id?: string
          notes?: string | null
          reason?: string | null
          start_date: string
          user_id: string
        }
        Update: {
          absence_type?: string
          certificate_url?: string | null
          cid_code?: string | null
          created_at?: string
          employee_id?: string
          end_date?: string | null
          id?: string
          notes?: string | null
          reason?: string | null
          start_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_absences_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_benefits: {
        Row: {
          benefit_type: string
          created_at: string
          daily_cost: number
          employee_id: string
          id: string
          month_reference: string
          total_value: number
          user_id: string
          working_days: number
        }
        ComputedFields: never
        Insert: {
          benefit_type: string
          created_at?: string
          daily_cost?: number
          employee_id: string
          id?: string
          month_reference: string
          total_value?: number
          user_id: string
          working_days?: number
        }
        Update: {
          benefit_type?: string
          created_at?: string
          daily_cost?: number
          employee_id?: string
          id?: string
          month_reference?: string
          total_value?: number
          user_id?: string
          working_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "employee_benefits_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_documents: {
        Row: {
          created_at: string
          doc_type: string
          employee_id: string
          file_url: string
          id: string
          notes: string | null
          reference_month: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_type?: string
          employee_id: string
          file_url: string
          id?: string
          notes?: string | null
          reference_month: string
          user_id: string
        }
        Update: {
          created_at?: string
          doc_type?: string
          employee_id?: string
          file_url?: string
          id?: string
          notes?: string | null
          reference_month?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_documents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_exams: {
        Row: {
          created_at: string
          employee_id: string
          exam_date: string
          exam_type: string
          file_url: string | null
          id: string
          next_exam_date: string | null
          notes: string | null
          result: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_id: string
          exam_date: string
          exam_type: string
          file_url?: string | null
          id?: string
          next_exam_date?: string | null
          notes?: string | null
          result?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          employee_id?: string
          exam_date?: string
          exam_type?: string
          file_url?: string | null
          id?: string
          next_exam_date?: string | null
          notes?: string | null
          result?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_exams_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_vacations: {
        Row: {
          created_at: string
          days: number
          employee_id: string
          id: string
          notes: string | null
          period_end: string
          period_start: string
          receipt_url: string | null
          status: string
          user_id: string
          vacation_end: string | null
          vacation_start: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days?: number
          employee_id: string
          id?: string
          notes?: string | null
          period_end: string
          period_start: string
          receipt_url?: string | null
          status?: string
          user_id: string
          vacation_end?: string | null
          vacation_start?: string | null
        }
        Update: {
          created_at?: string
          days?: number
          employee_id?: string
          id?: string
          notes?: string | null
          period_end?: string
          period_start?: string
          receipt_url?: string | null
          status?: string
          user_id?: string
          vacation_end?: string | null
          vacation_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_vacations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          address_cep: string | null
          address_city: string | null
          address_complement: string | null
          address_neighborhood: string | null
          address_number: string | null
          address_state: string | null
          address_street: string | null
          admission_date: string | null
          bank_account: string | null
          bank_agency: string | null
          bank_name: string | null
          birth_date: string | null
          cpf: string | null
          created_at: string
          department: string | null
          email: string | null
          id: string
          name: string
          phone: string | null
          photo_url: string | null
          position: string | null
          rg: string | null
          salary: number | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_cep?: string | null
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          admission_date?: string | null
          bank_account?: string | null
          bank_agency?: string | null
          bank_name?: string | null
          birth_date?: string | null
          cpf?: string | null
          created_at?: string
          department?: string | null
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          photo_url?: string | null
          position?: string | null
          rg?: string | null
          salary?: number | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          address_cep?: string | null
          address_city?: string | null
          address_complement?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          admission_date?: string | null
          bank_account?: string | null
          bank_agency?: string | null
          bank_name?: string | null
          birth_date?: string | null
          cpf?: string | null
          created_at?: string
          department?: string | null
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          photo_url?: string | null
          position?: string | null
          rg?: string | null
          salary?: number | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      espacos_locacao: {
        Row: {
          capacidade_maxima: number
          created_at: string
          descricao: string | null
          id: string
          is_active: boolean
          nome: string
          preco_base: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          capacidade_maxima?: number
          created_at?: string
          descricao?: string | null
          id?: string
          is_active?: boolean
          nome: string
          preco_base?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          capacidade_maxima?: number
          created_at?: string
          descricao?: string | null
          id?: string
          is_active?: boolean
          nome?: string
          preco_base?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      event_reservation_items: {
        Row: {
          created_at: string
          id: string
          reservation_id: string
          seat_id: string | null
          table_id: string
          unit_price: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reservation_id: string
          seat_id?: string | null
          table_id: string
          unit_price?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reservation_id?: string
          seat_id?: string | null
          table_id?: string
          unit_price?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_reservation_items_reservation_id_fkey"
            columns: ["reservation_id"]
            isOneToOne: false
            referencedRelation: "event_reservations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_reservation_items_seat_id_fkey"
            columns: ["seat_id"]
            isOneToOne: false
            referencedRelation: "event_seats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_reservation_items_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "event_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      event_reservations: {
        Row: {
          checked_in: boolean
          checked_in_at: string | null
          client_document: string | null
          client_name: string
          client_phone: string | null
          created_at: string
          event_id: string
          id: string
          payment_method: string | null
          qr_code: string | null
          status: string
          total_amount: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checked_in?: boolean
          checked_in_at?: string | null
          client_document?: string | null
          client_name: string
          client_phone?: string | null
          created_at?: string
          event_id: string
          id?: string
          payment_method?: string | null
          qr_code?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          checked_in?: boolean
          checked_in_at?: string | null
          client_document?: string | null
          client_name?: string
          client_phone?: string | null
          created_at?: string
          event_id?: string
          id?: string
          payment_method?: string | null
          qr_code?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_reservations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_seats: {
        Row: {
          created_at: string
          id: string
          seat_number: number
          status: string
          table_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          seat_number: number
          status?: string
          table_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          seat_number?: number
          status?: string
          table_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_seats_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "event_tables"
            referencedColumns: ["id"]
          },
        ]
      }
      event_tables: {
        Row: {
          area: string
          created_at: string
          event_id: string
          id: string
          pos_x: number
          pos_y: number
          price: number
          seats_count: number
          status: string
          table_number: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          created_at?: string
          event_id: string
          id?: string
          pos_x?: number
          pos_y?: number
          price?: number
          seats_count?: number
          status?: string
          table_number: number
          user_id: string
        }
        Update: {
          area?: string
          created_at?: string
          event_id?: string
          id?: string
          pos_x?: number
          pos_y?: number
          price?: number
          seats_count?: number
          status?: string
          table_number?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_tables_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number
          created_at: string
          description: string | null
          event_date: string
          event_time: string
          id: string
          layout_url: string | null
          location: string
          name: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number
          created_at?: string
          description?: string | null
          event_date: string
          event_time?: string
          id?: string
          layout_url?: string | null
          location?: string
          name: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          capacity?: number
          created_at?: string
          description?: string | null
          event_date?: string
          event_time?: string
          id?: string
          layout_url?: string | null
          location?: string
          name?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      locacao_reservas: {
        Row: {
          cliente_documento: string | null
          cliente_email: string | null
          cliente_nome: string
          cliente_telefone: string | null
          contrato_assinado_url: string | null
          contrato_modelo_url: string | null
          created_at: string
          data_evento: string
          espaco_id: string
          event_id: string | null
          hora_fim: string | null
          hora_inicio: string | null
          id: string
          observacoes: string | null
          protocolo: string | null
          status: string
          tipo_evento: string | null
          total_lugares: number
          turno: string
          updated_at: string
          user_id: string
          valor_total: number
          whatsapp_enviado_at: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_documento?: string | null
          cliente_email?: string | null
          cliente_nome: string
          cliente_telefone?: string | null
          contrato_assinado_url?: string | null
          contrato_modelo_url?: string | null
          created_at?: string
          data_evento: string
          espaco_id: string
          event_id?: string | null
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          observacoes?: string | null
          protocolo?: string | null
          status?: string
          tipo_evento?: string | null
          total_lugares?: number
          turno: string
          updated_at?: string
          user_id: string
          valor_total?: number
          whatsapp_enviado_at?: string | null
        }
        Update: {
          cliente_documento?: string | null
          cliente_email?: string | null
          cliente_nome?: string
          cliente_telefone?: string | null
          contrato_assinado_url?: string | null
          contrato_modelo_url?: string | null
          created_at?: string
          data_evento?: string
          espaco_id?: string
          event_id?: string | null
          hora_fim?: string | null
          hora_inicio?: string | null
          id?: string
          observacoes?: string | null
          protocolo?: string | null
          status?: string
          tipo_evento?: string | null
          total_lugares?: number
          turno?: string
          updated_at?: string
          user_id?: string
          valor_total?: number
          whatsapp_enviado_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "locacao_reservas_espaco_id_fkey"
            columns: ["espaco_id"]
            isOneToOne: false
            referencedRelation: "espacos_locacao"
            referencedColumns: ["id"]
          },
        ]
      }
      mensalidades: {
        Row: {
          associado_id: string
          bank_account_id: string | null
          competencia: string
          created_at: string
          forma_pagamento: string | null
          id: string
          linha_digitavel: string | null
          observacoes: string | null
          pago_em: string | null
          pix_payload: string | null
          pix_txid: string | null
          status: string
          updated_at: string
          user_id: string
          valor: number
          vencimento: string
        }
        ComputedFields: never
        Insert: {
          associado_id: string
          bank_account_id?: string | null
          competencia: string
          created_at?: string
          forma_pagamento?: string | null
          id?: string
          linha_digitavel?: string | null
          observacoes?: string | null
          pago_em?: string | null
          pix_payload?: string | null
          pix_txid?: string | null
          status?: string
          updated_at?: string
          user_id: string
          valor?: number
          vencimento: string
        }
        Update: {
          associado_id?: string
          bank_account_id?: string | null
          competencia?: string
          created_at?: string
          forma_pagamento?: string | null
          id?: string
          linha_digitavel?: string | null
          observacoes?: string | null
          pago_em?: string | null
          pix_payload?: string | null
          pix_txid?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          valor?: number
          vencimento?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensalidades_associado_id_fkey"
            columns: ["associado_id"]
            isOneToOne: false
            referencedRelation: "associados"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          account_id: string
          amount: number
          bank_account_id: string | null
          created_at: string
          discount_amount: number
          id: string
          interest_amount: number
          notes: string | null
          paid_at: string
          payment_method: string
          principal_amount: number | null
          settlement_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          bank_account_id?: string | null
          created_at?: string
          discount_amount?: number
          id?: string
          interest_amount?: number
          notes?: string | null
          paid_at: string
          payment_method: string
          principal_amount?: number | null
          settlement_id?: string | null
          user_id: string
        }
        Update: {
          account_id?: string
          amount?: number
          bank_account_id?: string | null
          created_at?: string
          discount_amount?: number
          id?: string
          interest_amount?: number
          notes?: string | null
          paid_at?: string
          payment_method?: string
          principal_amount?: number | null
          settlement_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      portaria_locais: {
        Row: {
          created_at: string
          descricao: string | null
          id: string
          is_active: boolean
          nome: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string | null
          id?: string
          is_active?: boolean
          nome: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          id?: string
          is_active?: boolean
          nome?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      portaria_plantoes: {
        Row: {
          created_at: string
          data: string
          employee_id: string
          hora_fim: string
          hora_inicio: string
          id: string
          observacoes: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          employee_id: string
          hora_fim: string
          hora_inicio: string
          id?: string
          observacoes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: string
          employee_id?: string
          hora_fim?: string
          hora_inicio?: string
          id?: string
          observacoes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portaria_plantoes_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      portaria_visitas: {
        Row: {
          created_at: string
          destino_nome: string | null
          documento: string | null
          entrada_at: string
          foto_url: string | null
          id: string
          local_id: string | null
          observacoes: string | null
          recepcionista_employee_id: string | null
          recepcionista_foto_url: string | null
          recepcionista_nome: string | null
          registrado_por: string | null
          saida_at: string | null
          updated_at: string
          user_id: string
          visitante_nome: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destino_nome?: string | null
          documento?: string | null
          entrada_at?: string
          foto_url?: string | null
          id?: string
          local_id?: string | null
          observacoes?: string | null
          recepcionista_employee_id?: string | null
          recepcionista_foto_url?: string | null
          recepcionista_nome?: string | null
          registrado_por?: string | null
          saida_at?: string | null
          updated_at?: string
          user_id: string
          visitante_nome: string
        }
        Update: {
          created_at?: string
          destino_nome?: string | null
          documento?: string | null
          entrada_at?: string
          foto_url?: string | null
          id?: string
          local_id?: string | null
          observacoes?: string | null
          recepcionista_employee_id?: string | null
          recepcionista_foto_url?: string | null
          recepcionista_nome?: string | null
          registrado_por?: string | null
          saida_at?: string | null
          updated_at?: string
          user_id?: string
          visitante_nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "portaria_visitas_local_id_fkey"
            columns: ["local_id"]
            isOneToOne: false
            referencedRelation: "portaria_locais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portaria_visitas_recepcionista_employee_id_fkey"
            columns: ["recepcionista_employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      receipt_numbers: {
        Row: {
          created_at: string
          id: string
          last_number: number
          updated_at: string
          user_id: string
          year_month: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_number?: number
          updated_at?: string
          user_id: string
          year_month: string
        }
        Update: {
          created_at?: string
          id?: string
          last_number?: number
          updated_at?: string
          user_id?: string
          year_month?: string
        }
        Relationships: []
      }
      receipt_settings: {
        Row: {
          beneficiario_cidade: string | null
          beneficiario_nome: string | null
          city: string | null
          company_address: string | null
          company_document: string | null
          company_email: string | null
          company_name: string | null
          company_phone: string | null
          created_at: string
          footer_text: string | null
          header_text: string | null
          id: string
          logo_url: string | null
          pix_key: string | null
          pix_key_type: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          beneficiario_cidade?: string | null
          beneficiario_nome?: string | null
          city?: string | null
          company_address?: string | null
          company_document?: string | null
          company_email?: string | null
          company_name?: string | null
          company_phone?: string | null
          created_at?: string
          footer_text?: string | null
          header_text?: string | null
          id?: string
          logo_url?: string | null
          pix_key?: string | null
          pix_key_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          beneficiario_cidade?: string | null
          beneficiario_nome?: string | null
          city?: string | null
          company_address?: string | null
          company_document?: string | null
          company_email?: string | null
          company_name?: string | null
          company_phone?: string | null
          created_at?: string
          footer_text?: string | null
          header_text?: string | null
          id?: string
          logo_url?: string | null
          pix_key?: string | null
          pix_key_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      receipts: {
        Row: {
          account_id: string | null
          amount: number
          amount_written: string
          created_at: string
          id: string
          issue_date: string
          receipt_number: string
          receiver_document: string | null
          receiver_name: string
          reference: string
          sequence_number: number
          user_id: string
          year_month: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          amount_written: string
          created_at?: string
          id?: string
          issue_date?: string
          receipt_number: string
          receiver_document?: string | null
          receiver_name: string
          reference: string
          sequence_number: number
          user_id: string
          year_month: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          amount_written?: string
          created_at?: string
          id?: string
          issue_date?: string
          receipt_number?: string
          receiver_document?: string | null
          receiver_name?: string
          reference?: string
          sequence_number?: number
          user_id?: string
          year_month?: string
        }
        Relationships: [
          {
            foreignKeyName: "receipts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_account_receipts: {
        Row: {
          account_ids: string[]
          account_type: string
          created_at: string
          id: string
          receipt_data: NonNullable<Json>
          receipt_number: string
          settings_snapshot: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_ids: string[]
          account_type: string
          created_at?: string
          id?: string
          receipt_data: NonNullable<Json>
          receipt_number: string
          settings_snapshot?: Json | null
          user_id: string
        }
        Update: {
          account_ids?: string[]
          account_type?: string
          created_at?: string
          id?: string
          receipt_data?: NonNullable<Json>
          receipt_number?: string
          settings_snapshot?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      standalone_receipts: {
        Row: {
          account_type: string
          amount: number
          created_at: string
          document_number: string
          entity_snapshot: NonNullable<Json>
          id: string
          issue_date: string
          notes: string
          payment_method: string
          receipt_data: NonNullable<Json>
          receipt_number: string
          receiver_document: string
          receiver_name: string
          reference: string
          sequence_number: number
          settings_snapshot: Json | null
          supplier_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_type: string
          amount: number
          created_at?: string
          document_number?: string
          entity_snapshot: NonNullable<Json>
          id?: string
          issue_date: string
          notes?: string
          payment_method: string
          receipt_data: NonNullable<Json>
          receipt_number?: string
          receiver_document?: string
          receiver_name: string
          reference: string
          sequence_number?: never
          settings_snapshot?: Json | null
          supplier_id?: string | null
          user_id: string
        }
        Update: {
          account_type?: string
          amount?: number
          created_at?: string
          document_number?: string
          entity_snapshot?: NonNullable<Json>
          id?: string
          issue_date?: string
          notes?: string
          payment_method?: string
          receipt_data?: NonNullable<Json>
          receipt_number?: string
          receiver_document?: string
          receiver_name?: string
          reference?: string
          sequence_number?: never
          settings_snapshot?: Json | null
          supplier_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "standalone_receipts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          bank_account: string | null
          bank_account_type: string | null
          bank_agency: string | null
          bank_name: string | null
          created_at: string
          document: string | null
          email: string | null
          id: string
          name: string
          phone: string | null
          pix_key: string | null
          pix_key_type: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          bank_account?: string | null
          bank_account_type?: string | null
          bank_agency?: string | null
          bank_name?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          pix_key?: string | null
          pix_key_type?: string | null
          type?: string
          user_id: string
        }
        Update: {
          address?: string | null
          bank_account?: string | null
          bank_account_type?: string | null
          bank_agency?: string | null
          bank_name?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          pix_key?: string | null
          pix_key_type?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      settle_account_installments: {
        Args: {
          p_account_ids: string[]
          p_discount: number
          p_interest: number
          p_notes: string
          p_paid_at: string
          p_parts: Json
          p_principal: number
          p_settlement_id: string
        }
        Returns: undefined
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
