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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      ai_provider_access_state: {
        Row: {
          blocked: boolean
          blocked_at: string | null
          http_status: number | null
          id: boolean
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          blocked_at?: string | null
          http_status?: number | null
          id?: boolean
          reason?: string | null
        }
        Update: {
          blocked?: boolean
          blocked_at?: string | null
          http_status?: number | null
          id?: boolean
          reason?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          created_at: string
          currency: string
          details: NonNullable<Json>
          guest_info: NonNullable<Json>
          id: string
          reference: string
          status: string
          total_price: number
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          guest_info?: NonNullable<Json>
          id?: string
          reference: string
          status?: string
          total_price?: number
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          details?: NonNullable<Json>
          guest_info?: NonNullable<Json>
          id?: string
          reference?: string
          status?: string
          total_price?: number
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          icon: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          icon: string
          id?: string
          name: string
        }
        Update: {
          icon?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          topic: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          topic?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          topic?: string
          user_id?: string | null
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      flights: {
        Row: {
          airline: string
          arrive_at: string
          cabin: string
          created_at: string
          depart_at: string
          destination: string
          destination_city: string
          duration_min: number
          flight_number: string
          id: string
          origin: string
          origin_city: string
          price: number
          seats_available: number
          stops: number
        }
        ComputedFields: never
        Insert: {
          airline: string
          arrive_at: string
          cabin?: string
          created_at?: string
          depart_at: string
          destination: string
          destination_city: string
          duration_min: number
          flight_number: string
          id?: string
          origin: string
          origin_city: string
          price: number
          seats_available?: number
          stops?: number
        }
        Update: {
          airline?: string
          arrive_at?: string
          cabin?: string
          created_at?: string
          depart_at?: string
          destination?: string
          destination_city?: string
          duration_min?: number
          flight_number?: string
          id?: string
          origin?: string
          origin_city?: string
          price?: number
          seats_available?: number
          stops?: number
        }
        Relationships: []
      }
      hotel_rooms: {
        Row: {
          bed_type: string
          breakfast_included: boolean
          created_at: string
          hotel_id: string
          id: string
          max_guests: number
          name: string
          price_per_night: number
          refundable: boolean
        }
        ComputedFields: never
        Insert: {
          bed_type: string
          breakfast_included?: boolean
          created_at?: string
          hotel_id: string
          id?: string
          max_guests?: number
          name: string
          price_per_night: number
          refundable?: boolean
        }
        Update: {
          bed_type?: string
          breakfast_included?: boolean
          created_at?: string
          hotel_id?: string
          id?: string
          max_guests?: number
          name?: string
          price_per_night?: number
          refundable?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "hotel_rooms_hotel_id_fkey"
            columns: ["hotel_id"]
            isOneToOne: false
            referencedRelation: "hotels"
            referencedColumns: ["id"]
          },
        ]
      }
      hotels: {
        Row: {
          address: string
          amenities: string[]
          city: string
          country: string
          created_at: string
          description: string
          gallery: NonNullable<Json>
          id: string
          image_url: string
          lat: number
          lng: number
          name: string
          review_count: number
          review_score: number
          star_rating: number
        }
        ComputedFields: never
        Insert: {
          address: string
          amenities?: string[]
          city: string
          country: string
          created_at?: string
          description: string
          gallery?: NonNullable<Json>
          id?: string
          image_url: string
          lat?: number
          lng?: number
          name: string
          review_count?: number
          review_score?: number
          star_rating?: number
        }
        Update: {
          address?: string
          amenities?: string[]
          city?: string
          country?: string
          created_at?: string
          description?: string
          gallery?: NonNullable<Json>
          id?: string
          image_url?: string
          lat?: number
          lng?: number
          name?: string
          review_count?: number
          review_score?: number
          star_rating?: number
        }
        Relationships: []
      }
      listing_info_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          listing_id: string
          message: string
          name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          listing_id: string
          message: string
          name: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          listing_id?: string
          message?: string
          name?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_info_requests_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          category_id: string
          created_at: string
          description: string
          id: string
          image_url: string
          location: string
          price_range: string
          rating: number
          title: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          description: string
          id?: string
          image_url: string
          location: string
          price_range?: string
          rating?: number
          title: string
        }
        Update: {
          category_id?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string
          location?: string
          price_range?: string
          rating?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "listings_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      mcp_rate_counters: {
        Row: {
          bucket: string
          hits: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          hits?: number
          window_start: string
        }
        Update: {
          bucket?: string
          hits?: number
          window_start?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          id: string
          name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          id?: string
          name: string
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      property_submissions: {
        Row: {
          business_name: string
          category_id: string | null
          created_at: string
          description: string
          id: string
          image_url: string | null
          listing_id: string | null
          location: string
          phone: string | null
          reviewed_at: string | null
          starting_price: string | null
          status: string
          user_id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          business_name: string
          category_id?: string | null
          created_at?: string
          description: string
          id?: string
          image_url?: string | null
          listing_id?: string | null
          location: string
          phone?: string | null
          reviewed_at?: string | null
          starting_price?: string | null
          status?: string
          user_id?: string
          website?: string | null
        }
        Update: {
          business_name?: string
          category_id?: string | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          listing_id?: string | null
          location?: string
          phone?: string | null
          reviewed_at?: string | null
          starting_price?: string | null
          status?: string
          user_id?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_submissions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_submissions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurant_slots: {
        Row: {
          available: boolean
          created_at: string
          id: string
          party_size_max: number
          restaurant_id: string
          slot_at: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          created_at?: string
          id?: string
          party_size_max?: number
          restaurant_id: string
          slot_at: string
        }
        Update: {
          available?: boolean
          created_at?: string
          id?: string
          party_size_max?: number
          restaurant_id?: string
          slot_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_slots_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          address: string
          city: string
          created_at: string
          cuisine: string
          description: string
          id: string
          image_url: string
          lat: number
          lng: number
          name: string
          price_range: string
          review_count: number
          review_score: number
        }
        ComputedFields: never
        Insert: {
          address?: string
          city: string
          created_at?: string
          cuisine: string
          description: string
          id?: string
          image_url: string
          lat?: number
          lng?: number
          name: string
          price_range?: string
          review_count?: number
          review_score?: number
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          cuisine?: string
          description?: string
          id?: string
          image_url?: string
          lat?: number
          lng?: number
          name?: string
          price_range?: string
          review_count?: number
          review_score?: number
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string
          created_at: string
          id: string
          listing_id: string
          rating: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          comment: string
          created_at?: string
          id?: string
          listing_id: string
          rating: number
          user_id?: string | null
        }
        Update: {
          comment?: string
          created_at?: string
          id?: string
          listing_id?: string
          rating?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
          role: Database["public"]["Enums"]["app_role"]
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
      approve_submission: { Args: { _submission_id: string }; Returns: string }
      can_read_profile_email: {
        Args: { _profile_user_id: string }
        Returns: boolean
      }
      get_listing_reviewers: {
        Args: { _listing_id: string }
        Returns: {
          avatar_url: string
          name: string
          review_id: string
        }[]
      }
      get_my_email: { Args: Record<PropertyKey, never>; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      mcp_rate_limit_hit: { Args: Record<PropertyKey, never>; Returns: boolean }
      reject_submission: {
        Args: { _submission_id: string }
        Returns: undefined
      }
      submit_listing_info_request: {
        Args: {
          p_email: string
          p_listing_id: string
          p_message: string
          p_name: string
        }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
