// Hand-written to match supabase/migrations/0001_init.sql.
// If the schema changes, update this file to match (or regenerate with
// `supabase gen types typescript` once a real project exists).

export type AppRole = "user" | "admin";

export type LeadStatus = "new" | "contacted" | "closed";

export type PoolStatus =
  | "collecting"
  | "threshold_reached"
  | "negotiating"
  | "deal_secured"
  | "completed"
  | "cancelled";

export type PledgeStatus = "pledged" | "confirmed" | "withdrawn";

export interface Database {
  public: {
    Tables: {
      cities: {
        Row: {
          id: string;
          name: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["cities"]["Insert"]>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          phone: string | null;
          city_id: string | null;
          role: AppRole;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          phone?: string | null;
          city_id?: string | null;
          role?: AppRole;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      car_models: {
        Row: {
          id: string;
          brand: string;
          model: string;
          variant: string;
          fuel_type: string | null;
          body_type: string | null;
          transmission: string | null;
          seating: number | null;
          base_price: number;
          image_url: string | null;
          default_threshold: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          brand: string;
          model: string;
          variant: string;
          fuel_type?: string | null;
          body_type?: string | null;
          transmission?: string | null;
          seating?: number | null;
          base_price: number;
          image_url?: string | null;
          default_threshold?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["car_models"]["Insert"]>;
        Relationships: [];
      };
      pools: {
        Row: {
          id: string;
          car_model_id: string;
          city_id: string;
          target_month: string;
          threshold: number;
          status: PoolStatus;
          discount_percent: number | null;
          final_price: number | null;
          deadline: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          car_model_id: string;
          city_id: string;
          target_month: string;
          threshold: number;
          status?: PoolStatus;
          discount_percent?: number | null;
          final_price?: number | null;
          deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["pools"]["Insert"]>;
        Relationships: [];
      };
      pledges: {
        Row: {
          id: string;
          pool_id: string;
          user_id: string;
          status: PledgeStatus;
          budget_notes: string | null;
          referred_by_user_id: string | null;
          needs_financing: boolean | null;
          has_exchange: boolean | null;
          pincode: string | null;
          current_quote: number | null;
          current_quote_dealer: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          pool_id: string;
          user_id: string;
          status?: PledgeStatus;
          budget_notes?: string | null;
          referred_by_user_id?: string | null;
          needs_financing?: boolean | null;
          has_exchange?: boolean | null;
          pincode?: string | null;
          current_quote?: number | null;
          current_quote_dealer?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["pledges"]["Insert"]>;
        Relationships: [];
      };
      admin_audit_log: {
        Row: {
          id: string;
          actor_id: string | null;
          action: string;
          target_user_id: string | null;
          detail: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          action: string;
          target_user_id?: string | null;
          detail?: Record<string, unknown> | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["admin_audit_log"]["Insert"]>;
        Relationships: [];
      };
      chat_leads: {
        Row: {
          id: string;
          created_at: string;
          full_name: string;
          phone: string | null;
          email: string | null;
          city: string | null;
          interest: string | null;
          user_id: string | null;
          transcript: { role: string; text: string }[] | null;
          status: LeadStatus;
          notes: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          full_name: string;
          phone?: string | null;
          email?: string | null;
          city?: string | null;
          interest?: string | null;
          user_id?: string | null;
          transcript?: { role: string; text: string }[] | null;
          status?: LeadStatus;
          notes?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["chat_leads"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      pool_summary: {
        Row: {
          id: string;
          status: PoolStatus;
          threshold: number;
          discount_percent: number | null;
          final_price: number | null;
          target_month: string;
          deadline: string | null;
          created_at: string;
          car_model_id: string;
          brand: string;
          model: string;
          variant: string;
          image_url: string | null;
          base_price: number;
          city_id: string;
          city_name: string;
          pledge_count: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      join_pool: {
        Args: {
          p_car_model_id: string;
          p_city_id: string;
          p_target_month: string;
          p_budget_notes?: string | null;
          p_referred_by_user_id?: string | null;
          p_needs_financing?: boolean | null;
          p_has_exchange?: boolean | null;
          p_pincode?: string | null;
          p_current_quote?: number | null;
          p_current_quote_dealer?: string | null;
        };
        Returns: string;
      };
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
  };
}
