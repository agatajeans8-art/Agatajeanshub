// Gerado por scripts/gen-types-pglite.mjs — não edite à mão.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      attribution: {
        Row: {
          id: string
          store_id: string
          customer_id: string | null
          order_id: string | null
          source: Database["public"]["Enums"]["customer_origin"]
          fbclid: string | null
          fbc: string | null
          fbp: string | null
          ctwa_clid: string | null
          utm_source: string | null
          utm_medium: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_term: string | null
          campaign_id: string | null
          campaign_name: string | null
          adset_id: string | null
          ad_id: string | null
          ad_name: string | null
          landing_url: string | null
          client_ip: string | null
          client_user_agent: string | null
          is_demo: boolean
          created_at: string
          updated_at: string
          code: string | null
        }
        Insert: {
          id?: string
          store_id: string
          customer_id?: string | null
          order_id?: string | null
          source?: Database["public"]["Enums"]["customer_origin"]
          fbclid?: string | null
          fbc?: string | null
          fbp?: string | null
          ctwa_clid?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_term?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          adset_id?: string | null
          ad_id?: string | null
          ad_name?: string | null
          landing_url?: string | null
          client_ip?: string | null
          client_user_agent?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
          code?: string | null
        }
        Update: {
          id?: string
          store_id?: string
          customer_id?: string | null
          order_id?: string | null
          source?: Database["public"]["Enums"]["customer_origin"]
          fbclid?: string | null
          fbc?: string | null
          fbp?: string | null
          ctwa_clid?: string | null
          utm_source?: string | null
          utm_medium?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_term?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          adset_id?: string | null
          ad_id?: string | null
          ad_name?: string | null
          landing_url?: string | null
          client_ip?: string | null
          client_user_agent?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
          code?: string | null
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
            foreignKeyName: "attribution_order_fk"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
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
          id: string
          store_id: string
          actor_id: string | null
          action: string
          entity: string
          entity_id: string | null
          data: Json
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          actor_id?: string | null
          action: string
          entity: string
          entity_id?: string | null
          data?: Json
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          actor_id?: string | null
          action?: string
          entity?: string
          entity_id?: string | null
          data?: Json
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          campaign_id: string | null
          campaign_name: string
          month: string
          amount_cents: number
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          campaign_id?: string | null
          campaign_name: string
          month: string
          amount_cents: number
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          campaign_id?: string | null
          campaign_name?: string
          month?: string
          amount_cents?: number
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          session_id: string
          type: string
          amount_cents: number
          note: string | null
          user_id: string | null
          order_id: string | null
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          session_id: string
          type: string
          amount_cents: number
          note?: string | null
          user_id?: string | null
          order_id?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          session_id?: string
          type?: string
          amount_cents?: number
          note?: string | null
          user_id?: string | null
          order_id?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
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
          id: string
          store_id: string
          opened_by: string
          opened_at: string
          opening_cents: number
          closed_by: string | null
          closed_at: string | null
          counted_cents: number | null
          expected_cents: number | null
          difference_cents: number | null
          status: string
          notes: string | null
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          opened_by: string
          opened_at?: string
          opening_cents?: number
          closed_by?: string | null
          closed_at?: string | null
          counted_cents?: number | null
          expected_cents?: number | null
          difference_cents?: number | null
          status?: string
          notes?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          opened_by?: string
          opened_at?: string
          opening_cents?: number
          closed_by?: string | null
          closed_at?: string | null
          counted_cents?: number | null
          expected_cents?: number | null
          difference_cents?: number | null
          status?: string
          notes?: string | null
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          name: string
          sort: number
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          sort?: number
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          name?: string
          sort?: number
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          name: string
          starts_on: string | null
          active: boolean
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          starts_on?: string | null
          active?: boolean
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          name?: string
          starts_on?: string | null
          active?: boolean
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          seller_id: string
          rate_bps: number
          goal_bonus_bps: number
          goal_bonus_fixed_cents: number
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          seller_id: string
          rate_bps?: number
          goal_bonus_bps?: number
          goal_bonus_fixed_cents?: number
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          seller_id?: string
          rate_bps?: number
          goal_bonus_bps?: number
          goal_bonus_fixed_cents?: number
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          phone_e164: string
          ctwa_clid: string
          source_id: string | null
          source_type: string | null
          source_url: string | null
          headline: string | null
          body: string | null
          customer_id: string | null
          attribution_id: string | null
          raw: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          phone_e164: string
          ctwa_clid: string
          source_id?: string | null
          source_type?: string | null
          source_url?: string | null
          headline?: string | null
          body?: string | null
          customer_id?: string | null
          attribution_id?: string | null
          raw?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          phone_e164?: string
          ctwa_clid?: string
          source_id?: string | null
          source_type?: string | null
          source_url?: string | null
          headline?: string | null
          body?: string | null
          customer_id?: string | null
          attribution_id?: string | null
          raw?: Json | null
          created_at?: string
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
          id: string
          store_id: string
          customer_id: string
          purpose: string
          granted: boolean
          source: string
          ip: string | null
          user_agent: string | null
          recorded_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          customer_id: string
          purpose?: string
          granted: boolean
          source?: string
          ip?: string | null
          user_agent?: string | null
          recorded_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          customer_id?: string
          purpose?: string
          granted?: boolean
          source?: string
          ip?: string | null
          user_agent?: string | null
          recorded_by?: string | null
          created_at?: string
          updated_at?: string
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
          id: string
          store_id: string
          name: string
          trade_name: string | null
          document: string | null
          whatsapp: string | null
          email: string | null
          city: string | null
          state: string | null
          zip: string | null
          seller_id: string | null
          origin: Database["public"]["Enums"]["customer_origin"]
          tags: string[]
          notes: string | null
          marketing_consent: boolean
          last_contact_at: string | null
          first_order_at: string | null
          last_order_at: string | null
          is_demo: boolean
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          trade_name?: string | null
          document?: string | null
          whatsapp?: string | null
          email?: string | null
          city?: string | null
          state?: string | null
          zip?: string | null
          seller_id?: string | null
          origin?: Database["public"]["Enums"]["customer_origin"]
          tags?: string[]
          notes?: string | null
          marketing_consent?: boolean
          last_contact_at?: string | null
          first_order_at?: string | null
          last_order_at?: string | null
          is_demo?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          name?: string
          trade_name?: string | null
          document?: string | null
          whatsapp?: string | null
          email?: string | null
          city?: string | null
          state?: string | null
          zip?: string | null
          seller_id?: string | null
          origin?: Database["public"]["Enums"]["customer_origin"]
          tags?: string[]
          notes?: string | null
          marketing_consent?: boolean
          last_contact_at?: string | null
          first_order_at?: string | null
          last_order_at?: string | null
          is_demo?: boolean
          created_by?: string | null
          created_at?: string
          updated_at?: string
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
          id: string
          store_id: string
          seller_id: string | null
          month: string
          amount_cents: number
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          seller_id?: string | null
          month: string
          amount_cents: number
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          seller_id?: string | null
          month?: string
          amount_cents?: number
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          day: string
          name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          day: string
          name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          day?: string
          name?: string
          created_at?: string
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
          id: string
          store_id: string
          inventory_id: string
          variant_id: string
          expected: number
          counted: number | null
          difference: number | null
          counted_by: string | null
          counted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          inventory_id: string
          variant_id: string
          expected?: number
          counted?: number | null
          difference?: never
          counted_by?: string | null
          counted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          inventory_id?: string
          variant_id?: string
          expected?: number
          counted?: number | null
          difference?: never
          counted_by?: string | null
          counted_at?: string | null
          created_at?: string
          updated_at?: string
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
        ]
      }
      inventory_counts: {
        Row: {
          id: string
          store_id: string
          name: string
          status: string
          scope: Json
          created_by: string | null
          approved_by: string | null
          approved_at: string | null
          note: string | null
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          status?: string
          scope?: Json
          created_by?: string | null
          approved_by?: string | null
          approved_at?: string | null
          note?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          name?: string
          status?: string
          scope?: Json
          created_by?: string | null
          approved_by?: string | null
          approved_at?: string | null
          note?: string | null
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          event_name: string
          event_id: string
          event_time: string
          order_id: string | null
          customer_id: string | null
          value_cents: number | null
          status: string
          attempts: number
          next_attempt_at: string
          last_error: string | null
          response: Json | null
          request: Json | null
          test_mode: boolean
          sent_at: string | null
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          event_name: string
          event_id: string
          event_time?: string
          order_id?: string | null
          customer_id?: string | null
          value_cents?: number | null
          status?: string
          attempts?: number
          next_attempt_at?: string
          last_error?: string | null
          response?: Json | null
          request?: Json | null
          test_mode?: boolean
          sent_at?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          event_name?: string
          event_id?: string
          event_time?: string
          order_id?: string | null
          customer_id?: string | null
          value_cents?: number | null
          status?: string
          attempts?: number
          next_attempt_at?: string
          last_error?: string | null
          response?: Json | null
          request?: Json | null
          test_mode?: boolean
          sent_at?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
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
            foreignKeyName: "meta_events_queue_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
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
          order_item_id: string
          store_id: string
          unit_cost_cents: number
          created_at: string
          updated_at: string
        }
        Insert: {
          order_item_id: string
          store_id: string
          unit_cost_cents?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          order_item_id?: string
          store_id?: string
          unit_cost_cents?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_item_costs_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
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
          id: string
          store_id: string
          order_id: string
          product_id: string
          variant_id: string
          ref: string
          name: string
          color: string
          size: string
          sku: string
          qty: number
          unit_price_cents: number
          closed_grid_qty: number
          total_cents: number
          picked_qty: number
          returned_qty: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          order_id: string
          product_id: string
          variant_id: string
          ref: string
          name: string
          color: string
          size: string
          sku: string
          qty: number
          unit_price_cents: number
          closed_grid_qty?: number
          total_cents: number
          picked_qty?: number
          returned_qty?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          order_id?: string
          product_id?: string
          variant_id?: string
          ref?: string
          name?: string
          color?: string
          size?: string
          sku?: string
          qty?: number
          unit_price_cents?: number
          closed_grid_qty?: number
          total_cents?: number
          picked_qty?: number
          returned_qty?: number
          created_at?: string
          updated_at?: string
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
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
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
        ]
      }
      order_status_history: {
        Row: {
          id: string
          store_id: string
          order_id: string
          from_status: Database["public"]["Enums"]["order_status"] | null
          to_status: Database["public"]["Enums"]["order_status"]
          user_id: string | null
          note: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          order_id: string
          from_status?: Database["public"]["Enums"]["order_status"] | null
          to_status: Database["public"]["Enums"]["order_status"]
          user_id?: string | null
          note?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          order_id?: string
          from_status?: Database["public"]["Enums"]["order_status"] | null
          to_status?: Database["public"]["Enums"]["order_status"]
          user_id?: string | null
          note?: string | null
          created_at?: string
          updated_at?: string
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
          id: string
          store_id: string
          number: number
          code: string | null
          channel: Database["public"]["Enums"]["order_channel"]
          status: Database["public"]["Enums"]["order_status"]
          seller_id: string | null
          customer_id: string | null
          origin: Database["public"]["Enums"]["order_origin"]
          attribution_id: string | null
          subtotal_cents: number
          discount_cents: number
          shipping_cents: number
          total_cents: number
          items_count: number
          shipping_type: string | null
          shipping_carrier: string | null
          tracking_code: string | null
          shipping_address: Json | null
          notes: string | null
          public_token: string
          commission_rate_bps: number
          commission_cents: number
          cash_session_id: string | null
          paid_at: string | null
          shipped_at: string | null
          delivered_at: string | null
          canceled_at: string | null
          cancel_reason: string | null
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          number?: number
          code?: never
          channel: Database["public"]["Enums"]["order_channel"]
          status?: Database["public"]["Enums"]["order_status"]
          seller_id?: string | null
          customer_id?: string | null
          origin?: Database["public"]["Enums"]["order_origin"]
          attribution_id?: string | null
          subtotal_cents?: number
          discount_cents?: number
          shipping_cents?: number
          total_cents?: number
          items_count?: number
          shipping_type?: string | null
          shipping_carrier?: string | null
          tracking_code?: string | null
          shipping_address?: Json | null
          notes?: string | null
          public_token?: string
          commission_rate_bps?: number
          commission_cents?: number
          cash_session_id?: string | null
          paid_at?: string | null
          shipped_at?: string | null
          delivered_at?: string | null
          canceled_at?: string | null
          cancel_reason?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          number?: number
          code?: never
          channel?: Database["public"]["Enums"]["order_channel"]
          status?: Database["public"]["Enums"]["order_status"]
          seller_id?: string | null
          customer_id?: string | null
          origin?: Database["public"]["Enums"]["order_origin"]
          attribution_id?: string | null
          subtotal_cents?: number
          discount_cents?: number
          shipping_cents?: number
          total_cents?: number
          items_count?: number
          shipping_type?: string | null
          shipping_carrier?: string | null
          tracking_code?: string | null
          shipping_address?: Json | null
          notes?: string | null
          public_token?: string
          commission_rate_bps?: number
          commission_cents?: number
          cash_session_id?: string | null
          paid_at?: string | null
          shipped_at?: string | null
          delivered_at?: string | null
          canceled_at?: string | null
          cancel_reason?: string | null
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          order_id: string
          method: string
          amount_cents: number
          change_cents: number
          installments: number
          proof_path: string | null
          status: string
          received_by: string | null
          cash_session_id: string | null
          paid_at: string
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          order_id: string
          method: string
          amount_cents: number
          change_cents?: number
          installments?: number
          proof_path?: string | null
          status?: string
          received_by?: string | null
          cash_session_id?: string | null
          paid_at?: string
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          order_id?: string
          method?: string
          amount_cents?: number
          change_cents?: number
          installments?: number
          proof_path?: string | null
          status?: string
          received_by?: string | null
          cash_session_id?: string | null
          paid_at?: string
          is_demo?: boolean
          created_at?: string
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
          product_id: string
          store_id: string
          cost_cents: number
          created_at: string
          updated_at: string
        }
        Insert: {
          product_id: string
          store_id: string
          cost_cents?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          product_id?: string
          store_id?: string
          cost_cents?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_costs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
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
          id: string
          store_id: string
          product_id: string
          path: string
          url: string
          color: string | null
          sort: number
          is_cover: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          product_id: string
          path: string
          url: string
          color?: string | null
          sort?: number
          is_cover?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          product_id?: string
          path?: string
          url?: string
          color?: string | null
          sort?: number
          is_cover?: boolean
          created_at?: string
          updated_at?: string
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
          id: string
          store_id: string
          product_id: string
          min_qty: number
          price_cents: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          product_id: string
          min_qty: number
          price_cents: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          product_id?: string
          min_qty?: number
          price_cents?: number
          created_at?: string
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
          id: string
          store_id: string
          product_id: string
          color: string
          size: string
          sku: string
          ean: string
          price_cents: number | null
          min_stock: number
          active: boolean
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          product_id: string
          color: string
          size: string
          sku: string
          ean: string
          price_cents?: number | null
          min_stock?: number
          active?: boolean
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          product_id?: string
          color?: string
          size?: string
          sku?: string
          ean?: string
          price_cents?: number | null
          min_stock?: number
          active?: boolean
          is_demo?: boolean
          created_at?: string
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
          id: string
          store_id: string
          ref: string
          name: string
          category_id: string | null
          collection_id: string | null
          supplier_id: string | null
          grid_id: string | null
          fit: string | null
          fabric: string | null
          wash: string | null
          description: string | null
          ncm: string | null
          wholesale_price_cents: number
          closed_grid_discount_bps: number
          min_stock: number
          active: boolean
          cover_image_url: string | null
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          ref: string
          name: string
          category_id?: string | null
          collection_id?: string | null
          supplier_id?: string | null
          grid_id?: string | null
          fit?: string | null
          fabric?: string | null
          wash?: string | null
          description?: string | null
          ncm?: string | null
          wholesale_price_cents: number
          closed_grid_discount_bps?: number
          min_stock?: number
          active?: boolean
          cover_image_url?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          ref?: string
          name?: string
          category_id?: string | null
          collection_id?: string | null
          supplier_id?: string | null
          grid_id?: string | null
          fit?: string | null
          fabric?: string | null
          wash?: string | null
          description?: string | null
          ncm?: string | null
          wholesale_price_cents?: number
          closed_grid_discount_bps?: number
          min_stock?: number
          active?: boolean
          cover_image_url?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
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
          id: string
          store_id: string
          full_name: string
          email: string | null
          phone: string | null
          role: Database["public"]["Enums"]["app_role"]
          active: boolean
          avatar_url: string | null
          commission_rate_bps: number
          discount_limit_bps: number | null
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          store_id: string
          full_name: string
          email?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          active?: boolean
          avatar_url?: string | null
          commission_rate_bps?: number
          discount_limit_bps?: number | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          full_name?: string
          email?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          active?: boolean
          avatar_url?: string | null
          commission_rate_bps?: number
          discount_limit_bps?: number | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          id: string
          store_id: string
          min_order_pieces: number
          min_order_value_cents: number
          min_order_mode: string
          default_grid_id: string | null
          closed_grid_discount_bps: number
          payment_methods: string[]
          shipping_types: string[]
          working_weekdays: number[]
          discount_limits: Json
          ranking_show_values: boolean
          stale_product_days: number
          coverage_alert_days: number
          whatsapp_templates: Json
          pix_key: string | null
          payment_instructions: string | null
          meta_enabled: boolean
          meta_send_initiate_checkout: boolean
          created_at: string
          updated_at: string
          meta_dataset_id: string | null
        }
        Insert: {
          id?: string
          store_id: string
          min_order_pieces?: number
          min_order_value_cents?: number
          min_order_mode?: string
          default_grid_id?: string | null
          closed_grid_discount_bps?: number
          payment_methods?: string[]
          shipping_types?: string[]
          working_weekdays?: number[]
          discount_limits?: Json
          ranking_show_values?: boolean
          stale_product_days?: number
          coverage_alert_days?: number
          whatsapp_templates?: Json
          pix_key?: string | null
          payment_instructions?: string | null
          meta_enabled?: boolean
          meta_send_initiate_checkout?: boolean
          created_at?: string
          updated_at?: string
          meta_dataset_id?: string | null
        }
        Update: {
          id?: string
          store_id?: string
          min_order_pieces?: number
          min_order_value_cents?: number
          min_order_mode?: string
          default_grid_id?: string | null
          closed_grid_discount_bps?: number
          payment_methods?: string[]
          shipping_types?: string[]
          working_weekdays?: number[]
          discount_limits?: Json
          ranking_show_values?: boolean
          stale_product_days?: number
          coverage_alert_days?: number
          whatsapp_templates?: Json
          pix_key?: string | null
          payment_instructions?: string | null
          meta_enabled?: boolean
          meta_send_initiate_checkout?: boolean
          created_at?: string
          updated_at?: string
          meta_dataset_id?: string | null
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
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      size_grids: {
        Row: {
          id: string
          store_id: string
          name: string
          sizes: string[]
          is_default: boolean
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          sizes: string[]
          is_default?: boolean
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          name?: string
          sizes?: string[]
          is_default?: boolean
          is_demo?: boolean
          created_at?: string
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
          variant_id: string
          store_id: string
          on_hand: number
          reserved: number
          available: number | null
          last_in_at: string | null
          last_out_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          variant_id: string
          store_id: string
          on_hand?: number
          reserved?: number
          available?: never
          last_in_at?: string | null
          last_out_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          variant_id?: string
          store_id?: string
          on_hand?: number
          reserved?: number
          available?: never
          last_in_at?: string | null
          last_out_at?: string | null
          created_at?: string
          updated_at?: string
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
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          id: string
          store_id: string
          variant_id: string
          type: Database["public"]["Enums"]["movement_type"]
          qty: number
          origin: string
          reference: string | null
          order_id: string | null
          inventory_id: string | null
          unit_cost_cents: number | null
          note: string | null
          user_id: string | null
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          variant_id: string
          type: Database["public"]["Enums"]["movement_type"]
          qty: number
          origin?: string
          reference?: string | null
          order_id?: string | null
          inventory_id?: string | null
          unit_cost_cents?: number | null
          note?: string | null
          user_id?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          variant_id?: string
          type?: Database["public"]["Enums"]["movement_type"]
          qty?: number
          origin?: string
          reference?: string | null
          order_id?: string | null
          inventory_id?: string | null
          unit_cost_cents?: number | null
          note?: string | null
          user_id?: string | null
          is_demo?: boolean
          created_at?: string
          updated_at?: string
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
        ]
      }
      stores: {
        Row: {
          id: string
          store_id: string | null
          name: string
          legal_name: string | null
          document: string | null
          phone: string | null
          email: string | null
          address: Json
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id?: never
          name: string
          legal_name?: string | null
          document?: string | null
          phone?: string | null
          email?: string | null
          address?: Json
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: never
          name?: string
          legal_name?: string | null
          document?: string | null
          phone?: string | null
          email?: string | null
          address?: Json
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          id: string
          store_id: string
          name: string
          kind: string
          document: string | null
          phone: string | null
          email: string | null
          notes: string | null
          active: boolean
          is_demo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          store_id: string
          name: string
          kind?: string
          document?: string | null
          phone?: string | null
          email?: string | null
          notes?: string | null
          active?: boolean
          is_demo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          store_id?: string
          name?: string
          kind?: string
          document?: string | null
          phone?: string | null
          email?: string | null
          notes?: string | null
          active?: boolean
          is_demo?: boolean
          created_at?: string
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
          variant_id: string
          store_id: string
          cost_cents: number
          created_at: string
          updated_at: string
        }
        Insert: {
          variant_id: string
          store_id: string
          cost_cents: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          variant_id?: string
          store_id?: string
          cost_cents?: number
          created_at?: string
          updated_at?: string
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
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      mv_rfm: {
        Row: {
          store_id: string | null
          customer_id: string | null
          seller_id: string | null
          last_order_at: string | null
          recency_days: number | null
          frequency: number | null
          monetary_cents: number | null
          lifetime_orders: number | null
          lifetime_cents: number | null
          first_order_at: string | null
          r: number | null
          f: number | null
          m: number | null
          segment: string | null
          computed_at: string | null
        }
        Relationships: []
      }
      v_abc_curve: {
        Row: {
          store_id: string | null
          product_id: string | null
          ref: string | null
          name: string | null
          cover_image_url: string | null
          revenue_cents: number | null
          qty: number | null
          share_pct: number | null
          cum_pct: number | null
          abc_class: string | null
        }
        Relationships: []
      }
      v_product_performance: {
        Row: {
          store_id: string | null
          product_id: string | null
          ref: string | null
          name: string | null
          category_id: string | null
          collection_id: string | null
          cover_image_url: string | null
          active: boolean | null
          min_stock: number | null
          created_at: string | null
          on_hand: number | null
          reserved: number | null
          available: number | null
          qty_30d: number | null
          qty_90d: number | null
          revenue_90d: number | null
          last_sale_at: string | null
          days_since_last_sale: number | null
          avg_daily_30d: number | null
          coverage_days: number | null
          turnover_90d: number | null
        }
        Relationships: []
      }
      v_rfm: {
        Row: {
          customer_id: string | null
          store_id: string | null
          seller_id: string | null
          last_order_at: string | null
          recency_days: number | null
          frequency: number | null
          monetary_cents: number | null
          lifetime_orders: number | null
          lifetime_cents: number | null
          first_order_at: string | null
          r: number | null
          f: number | null
          m: number | null
          segment: string | null
          computed_at: string | null
          name: string | null
          trade_name: string | null
          whatsapp: string | null
          city: string | null
          state: string | null
          last_contact_at: string | null
          marketing_consent: boolean | null
        }
        Relationships: []
      }
      v_sales_daily: {
        Row: {
          store_id: string | null
          day: string | null
          channel: Database["public"]["Enums"]["order_channel"] | null
          seller_id: string | null
          orders: number | null
          revenue_cents: number | null
          pieces: number | null
          shipping_cents: number | null
          commission_cents: number | null
        }
        Relationships: []
      }
      v_sales_lines: {
        Row: {
          store_id: string | null
          order_id: string | null
          paid_at: string | null
          sale_date: string | null
          channel: Database["public"]["Enums"]["order_channel"] | null
          seller_id: string | null
          customer_id: string | null
          product_id: string | null
          variant_id: string | null
          category_id: string | null
          collection_id: string | null
          fit: string | null
          wash: string | null
          color: string | null
          size: string | null
          qty: number | null
          gross_cents: number | null
          net_cents: number | null
        }
        Relationships: []
      }
      v_stock_alerts: {
        Row: {
          store_id: string | null
          variant_id: string | null
          product_id: string | null
          ref: string | null
          name: string | null
          cover_image_url: string | null
          color: string | null
          size: string | null
          sku: string | null
          on_hand: number | null
          reserved: number | null
          available: number | null
          min_stock: number | null
          avg_daily: number | null
          coverage_days: number | null
          level: string | null
          suggested_qty: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_cash_movement: {
        Args: {
          p_type: string
          p_amount_cents: number
          p_note?: string
        }
        Returns: string
      }
      add_payment: {
        Args: {
          p_order: string
          p_method: string
          p_amount_cents: number
          p_proof_path?: string
          p_installments?: number
          p_change_cents?: number
        }
        Returns: string
      }
      approve_inventory: {
        Args: {
          p_inventory: string
        }
        Returns: number
      }
      attention_today: {
        Args: {
          p_store: string
        }
        Returns: Json
      }
      audit: {
        Args: {
          p_store: string
          p_action: string
          p_entity: string
          p_entity_id: string
          p_data?: Json
        }
        Returns: undefined
      }
      auth_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      auth_store: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      bootstrap_store: {
        Args: {
          p_store: string
          p_name: string
        }
        Returns: undefined
      }
      business_days: {
        Args: {
          p_store: string
          p_from: string
          p_to: string
        }
        Returns: number
      }
      can_see_customer: {
        Args: {
          p_seller: string
        }
        Returns: boolean
      }
      can_see_order: {
        Args: {
          p_seller: string
          p_channel: Database["public"]["Enums"]["order_channel"]
          p_status: Database["public"]["Enums"]["order_status"]
        }
        Returns: boolean
      }
      can_see_order_id: {
        Args: {
          p_order: string
        }
        Returns: boolean
      }
      cash_session_report: {
        Args: {
          p_session: string
        }
        Returns: Json
      }
      cash_sessions_open_for: {
        Args: {
          p_user: string
        }
        Returns: Database["public"]["Tables"]["cash_sessions"]["Row"][]
      }
      change_order_status: {
        Args: {
          p_order: string
          p_to: Database["public"]["Enums"]["order_status"]
          p_note?: string
          p_tracking?: string
        }
        Returns: undefined
      }
      claim_attribution_code: {
        Args: {
          p_customer: string
          p_code: string
        }
        Returns: boolean
      }
      clear_demo: {
        Args: {
          p_store: string
        }
        Returns: Json
      }
      close_cash_session: {
        Args: {
          p_counted_cents: number
          p_notes?: string
        }
        Returns: Json
      }
      color_code: {
        Args: {
          p: string
          p_max?: number
        }
        Returns: string
      }
      demo_pick: {
        Args: {
          arr: string[]
        }
        Returns: string
      }
      discount_limit_bps: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_public_order: {
        Args: {
          p_token: string
        }
        Returns: Json
      }
      gin_extract_query_trgm: {
        Args: {
          arg0: string
          arg1: string
          arg2: number
          arg3: string
          arg4: string
          arg5: string
          arg6: string
        }
        Returns: string
      }
      gin_extract_value_trgm: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: string
      }
      gin_trgm_consistent: {
        Args: {
          arg0: string
          arg1: number
          arg2: string
          arg3: number
          arg4: string
          arg5: string
          arg6: string
          arg7: string
        }
        Returns: boolean
      }
      gin_trgm_triconsistent: {
        Args: {
          arg0: string
          arg1: number
          arg2: string
          arg3: number
          arg4: string
          arg5: string
          arg6: string
        }
        Returns: string
      }
      gtrgm_compress: {
        Args: {
          arg0: string
        }
        Returns: string
      }
      gtrgm_consistent: {
        Args: {
          arg0: string
          arg1: string
          arg2: number
          arg3: string
          arg4: string
        }
        Returns: boolean
      }
      gtrgm_decompress: {
        Args: {
          arg0: string
        }
        Returns: string
      }
      gtrgm_distance: {
        Args: {
          arg0: string
          arg1: string
          arg2: number
          arg3: string
          arg4: string
        }
        Returns: number
      }
      gtrgm_in: {
        Args: {
          arg0: string
        }
        Returns: string
      }
      gtrgm_options: {
        Args: {
          arg0: string
        }
        Returns: undefined
      }
      gtrgm_out: {
        Args: {
          arg0: string
        }
        Returns: string
      }
      gtrgm_penalty: {
        Args: {
          arg0: string
          arg1: string
          arg2: string
        }
        Returns: string
      }
      gtrgm_picksplit: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: string
      }
      gtrgm_same: {
        Args: {
          arg0: string
          arg1: string
          arg2: string
        }
        Returns: string
      }
      gtrgm_union: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: string
      }
      has_role: {
        Args: {
          roles: Database["public"]["Enums"]["app_role"][]
        }
        Returns: boolean
      }
      is_manager: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      kpi_period: {
        Args: {
          p_store: string
          p_from: string
          p_to: string
          p_seller?: string
          p_channel?: Database["public"]["Enums"]["order_channel"]
          p_category?: string
          p_collection?: string
        }
        Returns: Json
      }
      kpi_scope: {
        Args: {
          p_store: string
          p_seller: string
        }
        Returns: string
      }
      kpi_summary: {
        Args: {
          p_store: string
          p_from: string
          p_to: string
          p_compare_from: string
          p_compare_to: string
          p_seller?: string
          p_channel?: Database["public"]["Enums"]["order_channel"]
          p_category?: string
          p_collection?: string
        }
        Returns: Json
      }
      leads_per_day: {
        Args: {
          p_store: string
          p_from: string
          p_to: string
        }
        Returns: {
          day: string
          leads: number
          buyers: number
        }[]
      }
      link_ctwa_referral: {
        Args: {
          p_customer: string
        }
        Returns: string
      }
      marketing_summary: {
        Args: {
          p_store: string
          p_from: string
          p_to: string
        }
        Returns: {
          campaign: string
          leads: number
          buyers: number
          orders: number
          revenue_cents: number
          spend_cents: number
          cost_per_sale_cents: number
          roas: number
          lead_to_purchase_pct: number
        }[]
      }
      next_internal_ean: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      open_cash_session: {
        Args: {
          p_opening_cents: number
          p_notes?: string
        }
        Returns: string
      }
      open_inventory: {
        Args: {
          p_name: string
          p_product_ids?: string[]
        }
        Returns: string
      }
      pdv_sale: {
        Args: {
          p_payload: Json
        }
        Returns: string
      }
      pick_item: {
        Args: {
          p_order: string
          p_code: string
        }
        Returns: Json
      }
      price_ref_lines: {
        Args: {
          p_product: string
          p_lines: Json
        }
        Returns: {
          variant_id: string
          qty: number
          unit_price_cents: number
          closed_grid_qty: number
          total_cents: number
        }[]
      }
      refresh_reserved: {
        Args: {
          p_variants: string[]
        }
        Returns: undefined
      }
      refresh_rfm: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      register_return: {
        Args: {
          p_order: string
          p_items: Json
          p_mode: string
          p_refund_method?: string
          p_note?: string
        }
        Returns: number
      }
      register_stock_movements: {
        Args: {
          p_type: Database["public"]["Enums"]["movement_type"]
          p_items: Json
          p_origin?: string
          p_reference?: string
          p_note?: string
        }
        Returns: number
      }
      require_role: {
        Args: {
          roles: Database["public"]["Enums"]["app_role"][]
        }
        Returns: undefined
      }
      reset_picking: {
        Args: {
          p_order: string
        }
        Returns: undefined
      }
      retry_meta_event: {
        Args: {
          p_id: string
        }
        Returns: undefined
      }
      rfm_scores: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Views"]["mv_rfm"]["Row"][]
      }
      rfm_segment: {
        Args: {
          r: number
          f: number
          m: number
        }
        Returns: string
      }
      sales_breakdown: {
        Args: {
          p_store: string
          p_from: string
          p_to: string
          p_dim: string
          p_seller?: string
          p_channel?: Database["public"]["Enums"]["order_channel"]
          p_limit?: number
        }
        Returns: {
          key: string
          label: string
          qty: number
          revenue_cents: number
          orders: number
        }[]
      }
      sales_series: {
        Args: {
          p_store: string
          p_from: string
          p_to: string
          p_bucket?: string
          p_seller?: string
          p_channel?: Database["public"]["Enums"]["order_channel"]
        }
        Returns: {
          bucket: string
          channel: Database["public"]["Enums"]["order_channel"]
          revenue_cents: number
          orders: number
          pieces: number
        }[]
      }
      save_order: {
        Args: {
          p_payload: Json
        }
        Returns: string
      }
      seed_demo_catalog: {
        Args: {
          p_store: string
          p_stock_user: string
          p_start: string
        }
        Returns: number
      }
      seed_demo_customers: {
        Args: {
          p_store: string
          p_sellers: string[]
          p_n: number
          p_start: string
        }
        Returns: number
      }
      seed_demo_day: {
        Args: {
          p_store: string
          p_day: string
          p_sellers: string[]
          p_cashier: string
          p_stock_user: string
          p_today: string
        }
        Returns: number
      }
      seed_demo_finish: {
        Args: {
          p_store: string
          p_sellers: string[]
          p_start: string
          p_today: string
        }
        Returns: undefined
      }
      seller_ranking: {
        Args: {
          p_store: string
          p_from: string
          p_to: string
        }
        Returns: {
          seller_id: string
          full_name: string
          avatar_url: string
          rank_position: number
          revenue_cents: number
          orders: number
          pieces: number
          goal_cents: number
          goal_pct: number
          is_me: boolean
        }[]
      }
      set_limit: {
        Args: {
          arg0: number
        }
        Returns: number
      }
      set_store_goal: {
        Args: {
          p_month: string
          p_amount_cents: number
          p_split?: boolean
        }
        Returns: undefined
      }
      show_limit: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      show_trgm: {
        Args: {
          arg0: string
        }
        Returns: string[]
      }
      similarity: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: number
      }
      similarity_dist: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: number
      }
      similarity_op: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: boolean
      }
      sp_date: {
        Args: {
          ts: string
        }
        Returns: string
      }
      sp_today: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      strict_word_similarity: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: number
      }
      strict_word_similarity_commutator_op: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: boolean
      }
      strict_word_similarity_dist_commutator_op: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: number
      }
      strict_word_similarity_dist_op: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: number
      }
      strict_word_similarity_op: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: boolean
      }
      top_products: {
        Args: {
          p_store: string
          p_from: string
          p_to: string
          p_by?: string
          p_limit?: number
          p_seller?: string
          p_channel?: Database["public"]["Enums"]["order_channel"]
        }
        Returns: {
          product_id: string
          ref: string
          name: string
          image: string
          qty: number
          revenue_cents: number
        }[]
      }
      update_order_shipping: {
        Args: {
          p_order: string
          p_shipping_type: string
          p_shipping_cents: number
          p_carrier: string
          p_tracking: string
        }
        Returns: undefined
      }
      variant_cost: {
        Args: {
          p_variant: string
        }
        Returns: number
      }
      word_similarity: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: number
      }
      word_similarity_commutator_op: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: boolean
      }
      word_similarity_dist_commutator_op: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: number
      }
      word_similarity_dist_op: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: number
      }
      word_similarity_op: {
        Args: {
          arg0: string
          arg1: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "gerente" | "vendedora" | "caixa" | "estoque"
      customer_origin: "meta_ads" | "click_to_whatsapp" | "organico" | "indicacao" | "loja_fisica" | "instagram" | "outro"
      movement_type: "entrada_compra" | "entrada_faccao" | "entrada_devolucao" | "entrada_troca" | "entrada_cancelamento" | "entrada_ajuste" | "saida_pdv" | "saida_pedido" | "saida_troca" | "saida_avaria" | "saida_ajuste" | "saida_brinde"
      order_channel: "pdv" | "whatsapp"
      order_origin: "meta_ads" | "click_to_whatsapp" | "organico" | "indicacao" | "recompra" | "loja_fisica"
      order_status: "rascunho" | "aguardando_pagamento" | "pago" | "em_separacao" | "conferido" | "embalado" | "enviado" | "entregue" | "cancelado"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"]
export type Views<T extends keyof PublicSchema["Views"]> = PublicSchema["Views"][T]["Row"]
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]
