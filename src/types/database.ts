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
      attribution: {
        Row: {
          ad_id: string | null
          ad_name: string | null
          adset_id: string | null
          campaign_id: string | null
          campaign_name: string | null
          client_ip: string | null
          client_user_agent: string | null
          code: string | null
          created_at: string
          ctwa_clid: string | null
          customer_id: string | null
          fbc: string | null
          fbclid: string | null
          fbp: string | null
          id: string
          is_demo: boolean
          landing_url: string | null
          order_id: string | null
          source: Database["public"]["Enums"]["customer_origin"]
          store_id: string
          updated_at: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          ad_id?: string | null
          ad_name?: string | null
          adset_id?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          client_ip?: string | null
          client_user_agent?: string | null
          code?: string | null
          created_at?: string
          ctwa_clid?: string | null
          customer_id?: string | null
          fbc?: string | null
          fbclid?: string | null
          fbp?: string | null
          id?: string
          is_demo?: boolean
          landing_url?: string | null
          order_id?: string | null
          source?: Database["public"]["Enums"]["customer_origin"]
          store_id: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          ad_id?: string | null
          ad_name?: string | null
          adset_id?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          client_ip?: string | null
          client_user_agent?: string | null
          code?: string | null
          created_at?: string
          ctwa_clid?: string | null
          customer_id?: string | null
          fbc?: string | null
          fbclid?: string | null
          fbp?: string | null
          id?: string
          is_demo?: boolean
          landing_url?: string | null
          order_id?: string | null
          source?: Database["public"]["Enums"]["customer_origin"]
          store_id?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attribution_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attribution_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "mv_rfm"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "attribution_order_fk"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attribution_order_fk"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "v_sales_lines"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "attribution_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          data: NonNullable<Json>
          entity: string
          entity_id: string | null
          id: string
          is_demo: boolean
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          entity: string
          entity_id?: string | null
          id?: string
          is_demo?: boolean
          store_id: string
          updated_at?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          data?: NonNullable<Json>
          entity?: string
          entity_id?: string | null
          id?: string
          is_demo?: boolean
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_log_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_spend: {
        Row: {
          amount_cents: number
          campaign_id: string | null
          campaign_name: string
          created_at: string
          id: string
          is_demo: boolean
          month: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          campaign_id?: string | null
          campaign_name: string
          created_at?: string
          id?: string
          is_demo?: boolean
          month: string
          store_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          campaign_id?: string | null
          campaign_name?: string
          created_at?: string
          id?: string
          is_demo?: boolean
          month?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_spend_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_movements: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          is_demo: boolean
          note: string | null
          order_id: string | null
          session_id: string
          store_id: string
          type: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          is_demo?: boolean
          note?: string | null
          order_id?: string | null
          session_id: string
          store_id: string
          type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          is_demo?: boolean
          note?: string | null
          order_id?: string | null
          session_id?: string
          store_id?: string
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cash_movements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "v_sales_lines"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "cash_movements_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cash_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_movements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_sessions: {
        Row: {
          closed_at: string | null
          closed_by: string | null
          counted_cents: number | null
          created_at: string
          difference_cents: number | null
          expected_cents: number | null
          id: string
          is_demo: boolean
          notes: string | null
          opened_at: string
          opened_by: string
          opening_cents: number
          status: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          closed_by?: string | null
          counted_cents?: number | null
          created_at?: string
          difference_cents?: number | null
          expected_cents?: number | null
          id?: string
          is_demo?: boolean
          notes?: string | null
          opened_at?: string
          opened_by: string
          opening_cents?: number
          status?: string
          store_id: string
          updated_at?: string
        }
        Update: {
          closed_at?: string | null
          closed_by?: string | null
          counted_cents?: number | null
          created_at?: string
          difference_cents?: number | null
          expected_cents?: number | null
          id?: string
          is_demo?: boolean
          notes?: string | null
          opened_at?: string
          opened_by?: string
          opening_cents?: number
          status?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_sessions_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_sessions_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cash_sessions_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          id: string
          is_demo: boolean
          name: string
          sort: number
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_demo?: boolean
          name: string
          sort?: number
          store_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_demo?: boolean
          name?: string
          sort?: number
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          active: boolean
          created_at: string
          id: string
          is_demo: boolean
          name: string
          starts_on: string | null
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          is_demo?: boolean
          name: string
          starts_on?: string | null
          store_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          is_demo?: boolean
          name?: string
          starts_on?: string | null
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collections_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      commission_rules: {
        Row: {
          created_at: string
          goal_bonus_bps: number
          goal_bonus_fixed_cents: number
          id: string
          is_demo: boolean
          rate_bps: number
          seller_id: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          goal_bonus_bps?: number
          goal_bonus_fixed_cents?: number
          id?: string
          is_demo?: boolean
          rate_bps?: number
          seller_id: string
          store_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          goal_bonus_bps?: number
          goal_bonus_fixed_cents?: number
          id?: string
          is_demo?: boolean
          rate_bps?: number
          seller_id?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commission_rules_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_rules_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      ctwa_referrals: {
        Row: {
          attribution_id: string | null
          body: string | null
          created_at: string
          ctwa_clid: string
          customer_id: string | null
          headline: string | null
          id: string
          phone_e164: string
          raw: Json | null
          source_id: string | null
          source_type: string | null
          source_url: string | null
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attribution_id?: string | null
          body?: string | null
          created_at?: string
          ctwa_clid: string
          customer_id?: string | null
          headline?: string | null
          id?: string
          phone_e164: string
          raw?: Json | null
          source_id?: string | null
          source_type?: string | null
          source_url?: string | null
          store_id: string
          updated_at?: string
        }
        Update: {
          attribution_id?: string | null
          body?: string | null
          created_at?: string
          ctwa_clid?: string
          customer_id?: string | null
          headline?: string | null
          id?: string
          phone_e164?: string
          raw?: Json | null
          source_id?: string | null
          source_type?: string | null
          source_url?: string | null
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ctwa_referrals_attribution_id_fkey"
            columns: ["attribution_id"]
            isOneToOne: false
            referencedRelation: "attribution"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ctwa_referrals_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ctwa_referrals_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "mv_rfm"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "ctwa_referrals_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_consents: {
        Row: {
          created_at: string
          customer_id: string
          granted: boolean
          id: string
          ip: string | null
          purpose: string
          recorded_by: string | null
          source: string
          store_id: string
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          granted: boolean
          id?: string
          ip?: string | null
          purpose?: string
          recorded_by?: string | null
          source?: string
          store_id: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string
          granted?: boolean
          id?: string
          ip?: string | null
          purpose?: string
          recorded_by?: string | null
          source?: string
          store_id?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_consents_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_consents_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "mv_rfm"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "customer_consents_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_consents_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          city: string | null
          created_at: string
          created_by: string | null
          document: string | null
          email: string | null
          first_order_at: string | null
          id: string
          is_demo: boolean
          last_contact_at: string | null
          last_order_at: string | null
          marketing_consent: boolean
          name: string
          notes: string | null
          origin: Database["public"]["Enums"]["customer_origin"]
          seller_id: string | null
          state: string | null
          store_id: string
          tags: string[]
          trade_name: string | null
          updated_at: string
          whatsapp: string | null
          zip: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          created_by?: string | null
          document?: string | null
          email?: string | null
          first_order_at?: string | null
          id?: string
          is_demo?: boolean
          last_contact_at?: string | null
          last_order_at?: string | null
          marketing_consent?: boolean
          name: string
          notes?: string | null
          origin?: Database["public"]["Enums"]["customer_origin"]
          seller_id?: string | null
          state?: string | null
          store_id: string
          tags?: string[]
          trade_name?: string | null
          updated_at?: string
          whatsapp?: string | null
          zip?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string
          created_by?: string | null
          document?: string | null
          email?: string | null
          first_order_at?: string | null
          id?: string
          is_demo?: boolean
          last_contact_at?: string | null
          last_order_at?: string | null
          marketing_consent?: boolean
          name?: string
          notes?: string | null
          origin?: Database["public"]["Enums"]["customer_origin"]
          seller_id?: string | null
          state?: string | null
          store_id?: string
          tags?: string[]
          trade_name?: string | null
          updated_at?: string
          whatsapp?: string | null
          zip?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customers_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customers_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          is_demo: boolean
          month: string
          seller_id: string | null
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          is_demo?: boolean
          month: string
          seller_id?: string | null
          store_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          is_demo?: boolean
          month?: string
          seller_id?: string | null
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goals_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      holidays: {
        Row: {
          created_at: string
          day: string
          id: string
          name: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          id?: string
          name: string
          store_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          day?: string
          id?: string
          name?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "holidays_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_count_items: {
        Row: {
          counted: number | null
          counted_at: string | null
          counted_by: string | null
          created_at: string
          difference: number | null
          expected: number
          id: string
          inventory_id: string
          store_id: string
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          counted?: number | null
          counted_at?: string | null
          counted_by?: string | null
          created_at?: string
          difference?: never
          expected?: number
          id?: string
          inventory_id: string
          store_id: string
          updated_at?: string
          variant_id: string
        }
        Update: {
          counted?: number | null
          counted_at?: string | null
          counted_by?: string | null
          created_at?: string
          difference?: never
          expected?: number
          id?: string
          inventory_id?: string
          store_id?: string
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_count_items_counted_by_fkey"
            columns: ["counted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_inventory_id_fkey"
            columns: ["inventory_id"]
            isOneToOne: false
            referencedRelation: "inventory_counts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_count_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "v_stock_alerts"
            referencedColumns: ["variant_id"]
          },
        ]
      }
      inventory_counts: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          id: string
          is_demo: boolean
          name: string
          note: string | null
          scope: NonNullable<Json>
          status: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_demo?: boolean
          name: string
          note?: string | null
          scope?: NonNullable<Json>
          status?: string
          store_id: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_demo?: boolean
          name?: string
          note?: string | null
          scope?: NonNullable<Json>
          status?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_counts_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_counts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_counts_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_events_queue: {
        Row: {
          attempts: number
          created_at: string
          customer_id: string | null
          event_id: string
          event_name: string
          event_time: string
          id: string
          is_demo: boolean
          last_error: string | null
          next_attempt_at: string
          order_id: string | null
          request: Json | null
          response: Json | null
          sent_at: string | null
          status: string
          store_id: string
          test_mode: boolean
          updated_at: string
          value_cents: number | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          customer_id?: string | null
          event_id: string
          event_name: string
          event_time?: string
          id?: string
          is_demo?: boolean
          last_error?: string | null
          next_attempt_at?: string
          order_id?: string | null
          request?: Json | null
          response?: Json | null
          sent_at?: string | null
          status?: string
          store_id: string
          test_mode?: boolean
          updated_at?: string
          value_cents?: number | null
        }
        Update: {
          attempts?: number
          created_at?: string
          customer_id?: string | null
          event_id?: string
          event_name?: string
          event_time?: string
          id?: string
          is_demo?: boolean
          last_error?: string | null
          next_attempt_at?: string
          order_id?: string | null
          request?: Json | null
          response?: Json | null
          sent_at?: string | null
          status?: string
          store_id?: string
          test_mode?: boolean
          updated_at?: string
          value_cents?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "meta_events_queue_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_events_queue_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "mv_rfm"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "meta_events_queue_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_events_queue_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "v_sales_lines"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "meta_events_queue_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      order_item_costs: {
        Row: {
          created_at: string
          order_item_id: string
          store_id: string
          unit_cost_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          order_item_id: string
          store_id: string
          unit_cost_cents?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          order_item_id?: string
          store_id?: string
          unit_cost_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_item_costs_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: true
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_item_costs_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          closed_grid_qty: number
          color: string
          created_at: string
          id: string
          name: string
          order_id: string
          picked_qty: number
          product_id: string
          qty: number
          ref: string
          returned_qty: number
          size: string
          sku: string
          store_id: string
          total_cents: number
          unit_price_cents: number
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          closed_grid_qty?: number
          color: string
          created_at?: string
          id?: string
          name: string
          order_id: string
          picked_qty?: number
          product_id: string
          qty: number
          ref: string
          returned_qty?: number
          size: string
          sku: string
          store_id: string
          total_cents: number
          unit_price_cents: number
          updated_at?: string
          variant_id: string
        }
        Update: {
          closed_grid_qty?: number
          color?: string
          created_at?: string
          id?: string
          name?: string
          order_id?: string
          picked_qty?: number
          product_id?: string
          qty?: number
          ref?: string
          returned_qty?: number
          size?: string
          sku?: string
          store_id?: string
          total_cents?: number
          unit_price_cents?: number
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "v_sales_lines"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_product_performance"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "order_items_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "v_stock_alerts"
            referencedColumns: ["variant_id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          created_at: string
          from_status: Database["public"]["Enums"]["order_status"] | null
          id: string
          note: string | null
          order_id: string
          store_id: string
          to_status: Database["public"]["Enums"]["order_status"]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_status?: Database["public"]["Enums"]["order_status"] | null
          id?: string
          note?: string | null
          order_id: string
          store_id: string
          to_status: Database["public"]["Enums"]["order_status"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          from_status?: Database["public"]["Enums"]["order_status"] | null
          id?: string
          note?: string | null
          order_id?: string
          store_id?: string
          to_status?: Database["public"]["Enums"]["order_status"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "v_sales_lines"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "order_status_history_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_status_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          attribution_id: string | null
          cancel_reason: string | null
          canceled_at: string | null
          cash_session_id: string | null
          channel: Database["public"]["Enums"]["order_channel"]
          code: string | null
          commission_cents: number
          commission_rate_bps: number
          created_at: string
          customer_id: string | null
          delivered_at: string | null
          discount_cents: number
          id: string
          is_demo: boolean
          items_count: number
          notes: string | null
          number: number
          origin: Database["public"]["Enums"]["order_origin"]
          paid_at: string | null
          public_token: string
          seller_id: string | null
          shipped_at: string | null
          shipping_address: Json | null
          shipping_carrier: string | null
          shipping_cents: number
          shipping_type: string | null
          status: Database["public"]["Enums"]["order_status"]
          store_id: string
          subtotal_cents: number
          total_cents: number
          tracking_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attribution_id?: string | null
          cancel_reason?: string | null
          canceled_at?: string | null
          cash_session_id?: string | null
          channel: Database["public"]["Enums"]["order_channel"]
          code?: never
          commission_cents?: number
          commission_rate_bps?: number
          created_at?: string
          customer_id?: string | null
          delivered_at?: string | null
          discount_cents?: number
          id?: string
          is_demo?: boolean
          items_count?: number
          notes?: string | null
          number?: number
          origin?: Database["public"]["Enums"]["order_origin"]
          paid_at?: string | null
          public_token?: string
          seller_id?: string | null
          shipped_at?: string | null
          shipping_address?: Json | null
          shipping_carrier?: string | null
          shipping_cents?: number
          shipping_type?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          store_id: string
          subtotal_cents?: number
          total_cents?: number
          tracking_code?: string | null
          updated_at?: string
        }
        Update: {
          attribution_id?: string | null
          cancel_reason?: string | null
          canceled_at?: string | null
          cash_session_id?: string | null
          channel?: Database["public"]["Enums"]["order_channel"]
          code?: never
          commission_cents?: number
          commission_rate_bps?: number
          created_at?: string
          customer_id?: string | null
          delivered_at?: string | null
          discount_cents?: number
          id?: string
          is_demo?: boolean
          items_count?: number
          notes?: string | null
          number?: number
          origin?: Database["public"]["Enums"]["order_origin"]
          paid_at?: string | null
          public_token?: string
          seller_id?: string | null
          shipped_at?: string | null
          shipping_address?: Json | null
          shipping_carrier?: string | null
          shipping_cents?: number
          shipping_type?: string | null
          status?: Database["public"]["Enums"]["order_status"]
          store_id?: string
          subtotal_cents?: number
          total_cents?: number
          tracking_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_attribution_id_fkey"
            columns: ["attribution_id"]
            isOneToOne: false
            referencedRelation: "attribution"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_cash_session_fk"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "cash_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "mv_rfm"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_cents: number
          cash_session_id: string | null
          change_cents: number
          created_at: string
          id: string
          installments: number
          is_demo: boolean
          method: string
          order_id: string
          paid_at: string
          proof_path: string | null
          received_by: string | null
          status: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          cash_session_id?: string | null
          change_cents?: number
          created_at?: string
          id?: string
          installments?: number
          is_demo?: boolean
          method: string
          order_id: string
          paid_at?: string
          proof_path?: string | null
          received_by?: string | null
          status?: string
          store_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          cash_session_id?: string | null
          change_cents?: number
          created_at?: string
          id?: string
          installments?: number
          is_demo?: boolean
          method?: string
          order_id?: string
          paid_at?: string
          proof_path?: string | null
          received_by?: string | null
          status?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_cash_session_fk"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "cash_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "v_sales_lines"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "payments_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      product_costs: {
        Row: {
          cost_cents: number
          created_at: string
          product_id: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cost_cents?: number
          created_at?: string
          product_id: string
          store_id: string
          updated_at?: string
        }
        Update: {
          cost_cents?: number
          created_at?: string
          product_id?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_costs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_costs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "v_product_performance"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "product_costs_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          color: string | null
          created_at: string
          id: string
          is_cover: boolean
          path: string
          product_id: string
          sort: number
          store_id: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          is_cover?: boolean
          path: string
          product_id: string
          sort?: number
          store_id: string
          updated_at?: string
          url: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          is_cover?: boolean
          path?: string
          product_id?: string
          sort?: number
          store_id?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_product_performance"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "product_images_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      product_price_tiers: {
        Row: {
          created_at: string
          id: string
          min_qty: number
          price_cents: number
          product_id: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          min_qty: number
          price_cents: number
          product_id: string
          store_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          min_qty?: number
          price_cents?: number
          product_id?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_price_tiers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_price_tiers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_product_performance"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "product_price_tiers_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          active: boolean
          color: string
          created_at: string
          ean: string
          id: string
          is_demo: boolean
          min_stock: number
          price_cents: number | null
          product_id: string
          size: string
          sku: string
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          color: string
          created_at?: string
          ean: string
          id?: string
          is_demo?: boolean
          min_stock?: number
          price_cents?: number | null
          product_id: string
          size: string
          sku: string
          store_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          color?: string
          created_at?: string
          ean?: string
          id?: string
          is_demo?: boolean
          min_stock?: number
          price_cents?: number | null
          product_id?: string
          size?: string
          sku?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_product_performance"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "product_variants_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean
          category_id: string | null
          closed_grid_discount_bps: number
          collection_id: string | null
          cover_image_url: string | null
          created_at: string
          description: string | null
          fabric: string | null
          fit: string | null
          grid_id: string | null
          id: string
          is_demo: boolean
          min_stock: number
          name: string
          ncm: string | null
          ref: string
          store_id: string
          supplier_id: string | null
          updated_at: string
          wash: string | null
          wholesale_price_cents: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_id?: string | null
          closed_grid_discount_bps?: number
          collection_id?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          fabric?: string | null
          fit?: string | null
          grid_id?: string | null
          id?: string
          is_demo?: boolean
          min_stock?: number
          name: string
          ncm?: string | null
          ref: string
          store_id: string
          supplier_id?: string | null
          updated_at?: string
          wash?: string | null
          wholesale_price_cents: number
        }
        Update: {
          active?: boolean
          category_id?: string | null
          closed_grid_discount_bps?: number
          collection_id?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          fabric?: string | null
          fit?: string | null
          grid_id?: string | null
          id?: string
          is_demo?: boolean
          min_stock?: number
          name?: string
          ncm?: string | null
          ref?: string
          store_id?: string
          supplier_id?: string | null
          updated_at?: string
          wash?: string | null
          wholesale_price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_grid_id_fkey"
            columns: ["grid_id"]
            isOneToOne: false
            referencedRelation: "size_grids"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          avatar_url: string | null
          commission_rate_bps: number
          created_at: string
          discount_limit_bps: number | null
          email: string | null
          full_name: string
          id: string
          is_demo: boolean
          phone: string | null
          role: Database["public"]["Enums"]["app_role"]
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          avatar_url?: string | null
          commission_rate_bps?: number
          created_at?: string
          discount_limit_bps?: number | null
          email?: string | null
          full_name: string
          id: string
          is_demo?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          store_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          avatar_url?: string | null
          commission_rate_bps?: number
          created_at?: string
          discount_limit_bps?: number | null
          email?: string | null
          full_name?: string
          id?: string
          is_demo?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_daily: {
        Row: {
          channel: Database["public"]["Enums"]["order_channel"]
          commission_cents: number
          created_at: string
          day: string
          discount_cents: number
          orders: number
          pieces: number
          revenue_cents: number
          seller_key: string
          shipping_cents: number
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel: Database["public"]["Enums"]["order_channel"]
          commission_cents?: number
          created_at?: string
          day: string
          discount_cents?: number
          orders?: number
          pieces?: number
          revenue_cents?: number
          seller_key: string
          shipping_cents?: number
          store_id: string
          updated_at?: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["order_channel"]
          commission_cents?: number
          created_at?: string
          day?: string
          discount_cents?: number
          orders?: number
          pieces?: number
          revenue_cents?: number
          seller_key?: string
          shipping_cents?: number
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_daily_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_daily_items: {
        Row: {
          channel: Database["public"]["Enums"]["order_channel"]
          color: string
          created_at: string
          day: string
          gross_cents: number
          net_cents: number
          order_lines: number
          product_id: string
          qty: number
          seller_key: string
          size: string
          store_id: string
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          channel: Database["public"]["Enums"]["order_channel"]
          color: string
          created_at?: string
          day: string
          gross_cents?: number
          net_cents?: number
          order_lines?: number
          product_id: string
          qty?: number
          seller_key: string
          size: string
          store_id: string
          updated_at?: string
          variant_id: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["order_channel"]
          color?: string
          created_at?: string
          day?: string
          gross_cents?: number
          net_cents?: number
          order_lines?: number
          product_id?: string
          qty?: number
          seller_key?: string
          size?: string
          store_id?: string
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_daily_items_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          closed_grid_discount_bps: number
          coverage_alert_days: number
          created_at: string
          default_grid_id: string | null
          discount_limits: NonNullable<Json>
          id: string
          meta_dataset_id: string | null
          meta_enabled: boolean
          meta_send_initiate_checkout: boolean
          min_order_mode: string
          min_order_pieces: number
          min_order_value_cents: number
          payment_instructions: string | null
          payment_methods: string[]
          pix_key: string | null
          ranking_show_values: boolean
          shipping_types: string[]
          stale_product_days: number
          store_id: string
          updated_at: string
          whatsapp_templates: NonNullable<Json>
          working_weekdays: number[]
        }
        ComputedFields: never
        Insert: {
          closed_grid_discount_bps?: number
          coverage_alert_days?: number
          created_at?: string
          default_grid_id?: string | null
          discount_limits?: NonNullable<Json>
          id?: string
          meta_dataset_id?: string | null
          meta_enabled?: boolean
          meta_send_initiate_checkout?: boolean
          min_order_mode?: string
          min_order_pieces?: number
          min_order_value_cents?: number
          payment_instructions?: string | null
          payment_methods?: string[]
          pix_key?: string | null
          ranking_show_values?: boolean
          shipping_types?: string[]
          stale_product_days?: number
          store_id: string
          updated_at?: string
          whatsapp_templates?: NonNullable<Json>
          working_weekdays?: number[]
        }
        Update: {
          closed_grid_discount_bps?: number
          coverage_alert_days?: number
          created_at?: string
          default_grid_id?: string | null
          discount_limits?: NonNullable<Json>
          id?: string
          meta_dataset_id?: string | null
          meta_enabled?: boolean
          meta_send_initiate_checkout?: boolean
          min_order_mode?: string
          min_order_pieces?: number
          min_order_value_cents?: number
          payment_instructions?: string | null
          payment_methods?: string[]
          pix_key?: string | null
          ranking_show_values?: boolean
          shipping_types?: string[]
          stale_product_days?: number
          store_id?: string
          updated_at?: string
          whatsapp_templates?: NonNullable<Json>
          working_weekdays?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "settings_default_grid_fk"
            columns: ["default_grid_id"]
            isOneToOne: false
            referencedRelation: "size_grids"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settings_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: true
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      size_grids: {
        Row: {
          created_at: string
          id: string
          is_default: boolean
          is_demo: boolean
          name: string
          sizes: string[]
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean
          is_demo?: boolean
          name: string
          sizes: string[]
          store_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean
          is_demo?: boolean
          name?: string
          sizes?: string[]
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "size_grids_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_balances: {
        Row: {
          available: number | null
          created_at: string
          last_in_at: string | null
          last_out_at: string | null
          on_hand: number
          reserved: number
          store_id: string
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          available?: never
          created_at?: string
          last_in_at?: string | null
          last_out_at?: string | null
          on_hand?: number
          reserved?: number
          store_id: string
          updated_at?: string
          variant_id: string
        }
        Update: {
          available?: never
          created_at?: string
          last_in_at?: string | null
          last_out_at?: string | null
          on_hand?: number
          reserved?: number
          store_id?: string
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_balances_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_balances_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: true
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_balances_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: true
            referencedRelation: "v_stock_alerts"
            referencedColumns: ["variant_id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          created_at: string
          id: string
          inventory_id: string | null
          is_demo: boolean
          note: string | null
          order_id: string | null
          origin: string
          qty: number
          reference: string | null
          store_id: string
          type: Database["public"]["Enums"]["movement_type"]
          unit_cost_cents: number | null
          updated_at: string
          user_id: string | null
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inventory_id?: string | null
          is_demo?: boolean
          note?: string | null
          order_id?: string | null
          origin?: string
          qty: number
          reference?: string | null
          store_id: string
          type: Database["public"]["Enums"]["movement_type"]
          unit_cost_cents?: number | null
          updated_at?: string
          user_id?: string | null
          variant_id: string
        }
        Update: {
          created_at?: string
          id?: string
          inventory_id?: string | null
          is_demo?: boolean
          note?: string | null
          order_id?: string | null
          origin?: string
          qty?: number
          reference?: string | null
          store_id?: string
          type?: Database["public"]["Enums"]["movement_type"]
          unit_cost_cents?: number | null
          updated_at?: string
          user_id?: string | null
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "v_stock_alerts"
            referencedColumns: ["variant_id"]
          },
        ]
      }
      stores: {
        Row: {
          address: NonNullable<Json>
          created_at: string
          document: string | null
          email: string | null
          id: string
          is_demo: boolean
          legal_name: string | null
          name: string
          phone: string | null
          store_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: NonNullable<Json>
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          is_demo?: boolean
          legal_name?: string | null
          name: string
          phone?: string | null
          store_id?: never
          updated_at?: string
        }
        Update: {
          address?: NonNullable<Json>
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          is_demo?: boolean
          legal_name?: string | null
          name?: string
          phone?: string | null
          store_id?: never
          updated_at?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          active: boolean
          created_at: string
          document: string | null
          email: string | null
          id: string
          is_demo: boolean
          kind: string
          name: string
          notes: string | null
          phone: string | null
          store_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          name: string
          notes?: string | null
          phone?: string | null
          store_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          name?: string
          notes?: string | null
          phone?: string | null
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      variant_costs: {
        Row: {
          cost_cents: number
          created_at: string
          store_id: string
          updated_at: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          cost_cents: number
          created_at?: string
          store_id: string
          updated_at?: string
          variant_id: string
        }
        Update: {
          cost_cents?: number
          created_at?: string
          store_id?: string
          updated_at?: string
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "variant_costs_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "variant_costs_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: true
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "variant_costs_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: true
            referencedRelation: "v_stock_alerts"
            referencedColumns: ["variant_id"]
          },
        ]
      }
    }
    Views: {
      mv_rfm: {
        Row: {
          computed_at: string | null
          customer_id: string | null
          f: number | null
          first_order_at: string | null
          frequency: number | null
          last_order_at: string | null
          lifetime_cents: number | null
          lifetime_orders: number | null
          m: number | null
          monetary_cents: number | null
          r: number | null
          recency_days: number | null
          segment: string | null
          seller_id: string | null
          store_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "customers_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customers_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      v_abc_curve: {
        Row: {
          abc_class: string | null
          cover_image_url: string | null
          cum_pct: number | null
          name: string | null
          product_id: string | null
          qty: number | null
          ref: string | null
          revenue_cents: number | null
          share_pct: number | null
          store_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "sales_daily_items_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      v_product_performance: {
        Row: {
          active: boolean | null
          available: number | null
          avg_daily_30d: number | null
          category_id: string | null
          collection_id: string | null
          cover_image_url: string | null
          coverage_days: number | null
          created_at: string | null
          days_since_last_sale: number | null
          last_sale_at: string | null
          min_stock: number | null
          name: string | null
          on_hand: number | null
          product_id: string | null
          qty_30d: number | null
          qty_90d: number | null
          ref: string | null
          reserved: number | null
          revenue_90d: number | null
          store_id: string | null
          turnover_90d: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      v_rfm: {
        Row: {
          city: string | null
          computed_at: string | null
          customer_id: string | null
          f: number | null
          first_order_at: string | null
          frequency: number | null
          last_contact_at: string | null
          last_order_at: string | null
          lifetime_cents: number | null
          lifetime_orders: number | null
          m: number | null
          marketing_consent: boolean | null
          monetary_cents: number | null
          name: string | null
          r: number | null
          recency_days: number | null
          segment: string | null
          seller_id: string | null
          state: string | null
          store_id: string | null
          trade_name: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_sales_daily: {
        Row: {
          channel: Database["public"]["Enums"]["order_channel"] | null
          commission_cents: number | null
          day: string | null
          orders: number | null
          pieces: number | null
          revenue_cents: number | null
          seller_id: string | null
          shipping_cents: number | null
          store_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel?: Database["public"]["Enums"]["order_channel"] | null
          commission_cents?: number | null
          day?: string | null
          orders?: number | null
          pieces?: number | null
          revenue_cents?: number | null
          seller_id?: never
          shipping_cents?: number | null
          store_id?: string | null
        }
        Update: {
          channel?: Database["public"]["Enums"]["order_channel"] | null
          commission_cents?: number | null
          day?: string | null
          orders?: number | null
          pieces?: number | null
          revenue_cents?: number | null
          seller_id?: never
          shipping_cents?: number | null
          store_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sales_daily_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      v_sales_lines: {
        Row: {
          category_id: string | null
          channel: Database["public"]["Enums"]["order_channel"] | null
          collection_id: string | null
          color: string | null
          customer_id: string | null
          fit: string | null
          gross_cents: number | null
          net_cents: number | null
          order_id: string | null
          paid_at: string | null
          product_id: string | null
          qty: number | null
          sale_date: string | null
          seller_id: string | null
          size: string | null
          store_id: string | null
          variant_id: string | null
          wash: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_product_performance"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "v_stock_alerts"
            referencedColumns: ["variant_id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "mv_rfm"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      v_stock_alerts: {
        Row: {
          available: number | null
          avg_daily: number | null
          color: string | null
          cover_image_url: string | null
          coverage_days: number | null
          level: string | null
          min_stock: number | null
          name: string | null
          on_hand: number | null
          product_id: string | null
          ref: string | null
          reserved: number | null
          size: string | null
          sku: string | null
          store_id: string | null
          suggested_qty: number | null
          variant_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "v_product_performance"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "product_variants_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      add_cash_movement: {
        Args: { p_amount_cents: number; p_note?: string; p_type: string }
        Returns: string
      }
      add_payment: {
        Args: {
          p_amount_cents: number
          p_change_cents?: number
          p_installments?: number
          p_method: string
          p_order: string
          p_proof_path?: string
        }
        Returns: string
      }
      approve_inventory: { Args: { p_inventory: string }; Returns: number }
      attention_today: { Args: { p_store: string }; Returns: Json }
      audit: {
        Args: {
          p_action: string
          p_data?: Json
          p_entity: string
          p_entity_id: string
          p_store: string
        }
        Returns: undefined
      }
      auth_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      auth_store: { Args: Record<PropertyKey, never>; Returns: string }
      bootstrap_store: {
        Args: { p_name: string; p_store: string }
        Returns: undefined
      }
      business_days: {
        Args: { p_from: string; p_store: string; p_to: string }
        Returns: number
      }
      can_see_customer: { Args: { p_seller: string }; Returns: boolean }
      can_see_order: {
        Args: {
          p_channel: Database["public"]["Enums"]["order_channel"]
          p_seller: string
          p_status: Database["public"]["Enums"]["order_status"]
        }
        Returns: boolean
      }
      can_see_order_id: { Args: { p_order: string }; Returns: boolean }
      cash_session_report: { Args: { p_session: string }; Returns: Json }
      cash_sessions_open_for: {
        Args: { p_user: string }
        Returns: {
          closed_at: string | null
          closed_by: string | null
          counted_cents: number | null
          created_at: string
          difference_cents: number | null
          expected_cents: number | null
          id: string
          is_demo: boolean
          notes: string | null
          opened_at: string
          opened_by: string
          opening_cents: number
          status: string
          store_id: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "cash_sessions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      change_order_status: {
        Args: {
          p_note?: string
          p_order: string
          p_to: Database["public"]["Enums"]["order_status"]
          p_tracking?: string
        }
        Returns: undefined
      }
      claim_attribution_code: {
        Args: { p_code: string; p_customer: string }
        Returns: boolean
      }
      clear_demo: { Args: { p_store: string }; Returns: Json }
      close_cash_session: {
        Args: { p_counted_cents: number; p_notes?: string }
        Returns: Json
      }
      color_code: { Args: { p: string; p_max?: number }; Returns: string }
      demo_pick: { Args: { arr: string[] }; Returns: string }
      discount_limit_bps: { Args: Record<PropertyKey, never>; Returns: number }
      get_public_order: { Args: { p_token: string }; Returns: Json }
      has_role: {
        Args: { roles: Database["public"]["Enums"]["app_role"][] }
        Returns: boolean
      }
      is_manager: { Args: Record<PropertyKey, never>; Returns: boolean }
      kpi_period: {
        Args: {
          p_category?: string
          p_channel?: Database["public"]["Enums"]["order_channel"]
          p_collection?: string
          p_from: string
          p_seller?: string
          p_store: string
          p_to: string
        }
        Returns: Json
      }
      kpi_scope: {
        Args: { p_seller: string; p_store: string }
        Returns: string
      }
      kpi_summary: {
        Args: {
          p_category?: string
          p_channel?: Database["public"]["Enums"]["order_channel"]
          p_collection?: string
          p_compare_from: string
          p_compare_to: string
          p_from: string
          p_seller?: string
          p_store: string
          p_to: string
        }
        Returns: Json
      }
      leads_per_day: {
        Args: { p_from: string; p_store: string; p_to: string }
        Returns: {
          buyers: number
          day: string
          leads: number
        }[]
      }
      link_ctwa_referral: { Args: { p_customer: string }; Returns: string }
      marketing_summary: {
        Args: { p_from: string; p_store: string; p_to: string }
        Returns: {
          buyers: number
          campaign: string
          cost_per_sale_cents: number
          lead_to_purchase_pct: number
          leads: number
          orders: number
          revenue_cents: number
          roas: number
          spend_cents: number
        }[]
      }
      next_internal_ean: { Args: Record<PropertyKey, never>; Returns: string }
      open_cash_session: {
        Args: { p_notes?: string; p_opening_cents: number }
        Returns: string
      }
      open_inventory: {
        Args: { p_name: string; p_product_ids?: string[] }
        Returns: string
      }
      pdv_sale: { Args: { p_payload: Json }; Returns: string }
      pick_item: { Args: { p_code: string; p_order: string }; Returns: Json }
      price_ref_lines: {
        Args: { p_lines: Json; p_product: string }
        Returns: {
          closed_grid_qty: number
          qty: number
          total_cents: number
          unit_price_cents: number
          variant_id: string
        }[]
      }
      rebuild_sales_aggregates: { Args: { p_store: string }; Returns: number }
      refresh_reserved: { Args: { p_variants: string[] }; Returns: undefined }
      refresh_rfm: { Args: Record<PropertyKey, never>; Returns: undefined }
      refresh_sales_day: {
        Args: { p_day: string; p_store: string }
        Returns: undefined
      }
      register_return: {
        Args: {
          p_items: Json
          p_mode: string
          p_note?: string
          p_order: string
          p_refund_method?: string
        }
        Returns: number
      }
      register_stock_movements: {
        Args: {
          p_items: Json
          p_note?: string
          p_origin?: string
          p_reference?: string
          p_type: Database["public"]["Enums"]["movement_type"]
        }
        Returns: number
      }
      require_role: {
        Args: { roles: Database["public"]["Enums"]["app_role"][] }
        Returns: undefined
      }
      reset_picking: { Args: { p_order: string }; Returns: undefined }
      retry_meta_event: { Args: { p_id: string }; Returns: undefined }
      rfm_scores: {
        Args: Record<PropertyKey, never>
        Returns: {
          computed_at: string | null
          customer_id: string | null
          f: number | null
          first_order_at: string | null
          frequency: number | null
          last_order_at: string | null
          lifetime_cents: number | null
          lifetime_orders: number | null
          m: number | null
          monetary_cents: number | null
          r: number | null
          recency_days: number | null
          segment: string | null
          seller_id: string | null
          store_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "mv_rfm"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      rfm_segment: {
        Args: { f: number; m: number; r: number }
        Returns: string
      }
      sales_breakdown: {
        Args: {
          p_channel?: Database["public"]["Enums"]["order_channel"]
          p_dim: string
          p_from: string
          p_limit?: number
          p_seller?: string
          p_store: string
          p_to: string
        }
        Returns: {
          key: string
          label: string
          orders: number
          qty: number
          revenue_cents: number
        }[]
      }
      sales_series: {
        Args: {
          p_bucket?: string
          p_channel?: Database["public"]["Enums"]["order_channel"]
          p_from: string
          p_seller?: string
          p_store: string
          p_to: string
        }
        Returns: {
          bucket: string
          channel: Database["public"]["Enums"]["order_channel"]
          orders: number
          pieces: number
          revenue_cents: number
        }[]
      }
      save_order: { Args: { p_payload: Json }; Returns: string }
      seed_demo_catalog: {
        Args: { p_start: string; p_stock_user: string; p_store: string }
        Returns: number
      }
      seed_demo_customers: {
        Args: {
          p_n: number
          p_sellers: string[]
          p_start: string
          p_store: string
        }
        Returns: number
      }
      seed_demo_day: {
        Args: {
          p_cashier: string
          p_day: string
          p_sellers: string[]
          p_stock_user: string
          p_store: string
          p_today: string
        }
        Returns: number
      }
      seed_demo_finish: {
        Args: {
          p_sellers: string[]
          p_start: string
          p_store: string
          p_today: string
        }
        Returns: undefined
      }
      seller_key: { Args: { p: string }; Returns: string }
      seller_ranking: {
        Args: { p_from: string; p_store: string; p_to: string }
        Returns: {
          avatar_url: string
          full_name: string
          goal_cents: number
          goal_pct: number
          is_me: boolean
          orders: number
          pieces: number
          rank_position: number
          revenue_cents: number
          seller_id: string
        }[]
      }
      set_store_goal: {
        Args: { p_amount_cents: number; p_month: string; p_split?: boolean }
        Returns: undefined
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      sp_date: { Args: { ts: string }; Returns: string }
      sp_today: { Args: Record<PropertyKey, never>; Returns: string }
      top_products: {
        Args: {
          p_by?: string
          p_channel?: Database["public"]["Enums"]["order_channel"]
          p_from: string
          p_limit?: number
          p_seller?: string
          p_store: string
          p_to: string
        }
        Returns: {
          image: string
          name: string
          product_id: string
          qty: number
          ref: string
          revenue_cents: number
        }[]
      }
      update_order_shipping: {
        Args: {
          p_carrier: string
          p_order: string
          p_shipping_cents: number
          p_shipping_type: string
          p_tracking: string
        }
        Returns: undefined
      }
      variant_cost: { Args: { p_variant: string }; Returns: number }
    }
    Enums: {
      app_role: "admin" | "gerente" | "vendedora" | "caixa" | "estoque"
      customer_origin:
        | "meta_ads"
        | "click_to_whatsapp"
        | "organico"
        | "indicacao"
        | "loja_fisica"
        | "instagram"
        | "outro"
      movement_type:
        | "entrada_compra"
        | "entrada_faccao"
        | "entrada_devolucao"
        | "entrada_troca"
        | "entrada_cancelamento"
        | "entrada_ajuste"
        | "saida_pdv"
        | "saida_pedido"
        | "saida_troca"
        | "saida_avaria"
        | "saida_ajuste"
        | "saida_brinde"
      order_channel: "pdv" | "whatsapp"
      order_origin:
        | "meta_ads"
        | "click_to_whatsapp"
        | "organico"
        | "indicacao"
        | "recompra"
        | "loja_fisica"
      order_status:
        | "rascunho"
        | "aguardando_pagamento"
        | "pago"
        | "em_separacao"
        | "conferido"
        | "embalado"
        | "enviado"
        | "entregue"
        | "cancelado"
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
      app_role: ["admin", "gerente", "vendedora", "caixa", "estoque"],
      customer_origin: [
        "meta_ads",
        "click_to_whatsapp",
        "organico",
        "indicacao",
        "loja_fisica",
        "instagram",
        "outro",
      ],
      movement_type: [
        "entrada_compra",
        "entrada_faccao",
        "entrada_devolucao",
        "entrada_troca",
        "entrada_cancelamento",
        "entrada_ajuste",
        "saida_pdv",
        "saida_pedido",
        "saida_troca",
        "saida_avaria",
        "saida_ajuste",
        "saida_brinde",
      ],
      order_channel: ["pdv", "whatsapp"],
      order_origin: [
        "meta_ads",
        "click_to_whatsapp",
        "organico",
        "indicacao",
        "recompra",
        "loja_fisica",
      ],
      order_status: [
        "rascunho",
        "aguardando_pagamento",
        "pago",
        "em_separacao",
        "conferido",
        "embalado",
        "enviado",
        "entregue",
        "cancelado",
      ],
    },
  },
} as const
