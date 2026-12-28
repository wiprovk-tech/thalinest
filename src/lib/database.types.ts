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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      cities: {
        Row: {
          created_at: string
          id: number
          name: string
          slug: string
          state_id: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          name: string
          slug: string
          state_id: number
        }
        Update: {
          created_at?: string
          id?: never
          name?: string
          slug?: string
          state_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "cities_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      cuisines: {
        Row: {
          city_id: number | null
          created_at: string
          description: string | null
          id: number
          is_active: boolean
          name: string
          slug: string
          state_id: number | null
        }
        ComputedFields: never
        Insert: {
          city_id?: number | null
          created_at?: string
          description?: string | null
          id?: never
          is_active?: boolean
          name: string
          slug: string
          state_id?: number | null
        }
        Update: {
          city_id?: number | null
          created_at?: string
          description?: string | null
          id?: never
          is_active?: boolean
          name?: string
          slug?: string
          state_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cuisines_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cuisines_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      dish_categories: {
        Row: {
          created_at: string
          description: string
          display_order: number
          icon: string
          id: number
          is_active: boolean
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          display_order?: number
          icon?: string
          id?: number
          is_active?: boolean
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number
          icon?: string
          id?: number
          is_active?: boolean
          name?: string
          slug?: string
        }
        Relationships: []
      }
      food_regions: {
        Row: {
          created_at: string
          id: number
          is_active: boolean
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: never
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      households: {
        Row: { id: string; name: string; created_by: string; created_at: string; updated_at: string }
        Insert: { id?: string; name: string; created_by: string; created_at?: string; updated_at?: string }
        Update: { id?: string; name?: string; created_by?: string; created_at?: string; updated_at?: string }
        Relationships: []
      }
      household_members: {
        Row: { id: string; household_id: string; user_id: string; role: string; joined_at: string }
        Insert: { id?: string; household_id: string; user_id: string; role: string; joined_at?: string }
        Update: { id?: string; household_id?: string; user_id?: string; role?: string; joined_at?: string }
        Relationships: [
          { foreignKeyName: "household_members_household_id_fkey"; columns: ["household_id"]; isOneToOne: false; referencedRelation: "households"; referencedColumns: ["id"] }
        ]
      }
      household_invitations: {
        Row: { id: string; household_id: string; invited_email: string; role: string; token_hash: string; invited_by: string; expires_at: string; accepted_at: string | null; revoked_at: string | null; created_at: string }
        Insert: { id?: string; household_id: string; invited_email: string; role?: string; token_hash: string; invited_by: string; expires_at: string; accepted_at?: string | null; revoked_at?: string | null; created_at?: string }
        Update: { id?: string; household_id?: string; invited_email?: string; role?: string; token_hash?: string; invited_by?: string; expires_at?: string; accepted_at?: string | null; revoked_at?: string | null; created_at?: string }
        Relationships: [
          { foreignKeyName: "household_invitations_household_id_fkey"; columns: ["household_id"]; isOneToOne: false; referencedRelation: "households"; referencedColumns: ["id"] }
        ]
      }
      grocery_list_items: {
        Row: {
          category: string
          created_at: string
          custom_name: string | null
          grocery_list_id: string
          id: string
          ingredient_id: string | null
          is_purchased: boolean
          notes: string | null
          quantity: number | null
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          custom_name?: string | null
          grocery_list_id: string
          id?: string
          ingredient_id?: string | null
          is_purchased?: boolean
          notes?: string | null
          quantity?: number | null
          unit?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          custom_name?: string | null
          grocery_list_id?: string
          id?: string
          ingredient_id?: string | null
          is_purchased?: boolean
          notes?: string | null
          quantity?: number | null
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "grocery_list_items_grocery_list_id_fkey"
            columns: ["grocery_list_id"]
            isOneToOne: false
            referencedRelation: "grocery_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grocery_list_items_ingredient_id_fkey"
            columns: ["ingredient_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id"]
          },
        ]
      }
      grocery_lists: {
        Row: {
          created_at: string
          id: string
          meal_plan_id: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          meal_plan_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          meal_plan_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grocery_lists_meal_plan_id_fkey"
            columns: ["meal_plan_id"]
            isOneToOne: false
            referencedRelation: "meal_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      ingredients: {
        Row: {
          category: string
          created_at: string
          default_unit: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          default_unit?: string | null
          id?: string
          name: string
        }
        Update: {
          category?: string
          created_at?: string
          default_unit?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      meal_plans: {
        Row: {
          created_at: string
          end_date: string
          id: string
          servings: number
          start_date: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          servings?: number
          start_date: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          servings?: number
          start_date?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pantry_items: {
        Row: {
          created_at: string
          custom_name: string | null
          expiry_date: string | null
          id: string
          ingredient_id: string | null
          quantity: number
          storage_location: string | null
          unit: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custom_name?: string | null
          expiry_date?: string | null
          id?: string
          ingredient_id?: string | null
          quantity?: number
          storage_location?: string | null
          unit: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          custom_name?: string | null
          expiry_date?: string | null
          id?: string
          ingredient_id?: string | null
          quantity?: number
          storage_location?: string | null
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pantry_items_ingredient_id_fkey"
            columns: ["ingredient_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id"]
          },
        ]
      }
      planned_meal_recipes: {
        Row: {
          created_at: string
          id: string
          planned_meal_id: string
          recipe_id: string
          selection_source: string
          servings: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          planned_meal_id: string
          recipe_id: string
          selection_source?: string
          servings?: number
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          planned_meal_id?: string
          recipe_id?: string
          selection_source?: string
          servings?: number
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "planned_meal_recipes_planned_meal_id_fkey"
            columns: ["planned_meal_id"]
            isOneToOne: false
            referencedRelation: "planned_meals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "planned_meal_recipes_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      planned_meals: {
        Row: {
          created_at: string
          id: string
          meal_date: string
          meal_plan_id: string
          meal_slot: string
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          meal_date: string
          meal_plan_id: string
          meal_slot: string
          notes?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          meal_date?: string
          meal_plan_id?: string
          meal_slot?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "planned_meals_meal_plan_id_fkey"
            columns: ["meal_plan_id"]
            isOneToOne: false
            referencedRelation: "meal_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_ingredients: {
        Row: {
          id: string
          ingredient_id: string
          quantity: number | null
          quantity_note: string | null
          recipe_id: string
          sort_order: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ingredient_id: string
          quantity?: number | null
          quantity_note?: string | null
          recipe_id: string
          sort_order?: number
          unit: string
        }
        Update: {
          id?: string
          ingredient_id?: string
          quantity?: number | null
          quantity_note?: string | null
          recipe_id?: string
          sort_order?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_ingredients_ingredient_id_fkey"
            columns: ["ingredient_id"]
            isOneToOne: false
            referencedRelation: "ingredients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_steps: {
        Row: {
          duration_minutes: number | null
          id: string
          instruction: string
          recipe_id: string
          step_number: number
        }
        ComputedFields: never
        Insert: {
          duration_minutes?: number | null
          id?: string
          instruction: string
          recipe_id: string
          step_number: number
        }
        Update: {
          duration_minutes?: number | null
          id?: string
          instruction?: string
          recipe_id?: string
          step_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "recipe_steps_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          categories: string[]
          city_id: number | null
          cook_minutes: number | null
          created_at: string
          cuisine_id: number | null
          description: string | null
          difficulty: string | null
          food_type: string
          id: string
          image_url: string | null
          is_featured: boolean
          is_published: boolean
          meal_types: string[]
          name: string
          nutrition: NonNullable<Json>
          prep_minutes: number | null
          region_id: number | null
          servings: number
          slug: string
          source_name: string | null
          source_url: string | null
          state_id: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categories?: string[]
          city_id?: number | null
          cook_minutes?: number | null
          created_at?: string
          cuisine_id?: number | null
          description?: string | null
          difficulty?: string | null
          food_type: string
          id?: string
          image_url?: string | null
          is_featured?: boolean
          is_published?: boolean
          meal_types?: string[]
          name: string
          nutrition?: NonNullable<Json>
          prep_minutes?: number | null
          region_id?: number | null
          servings?: number
          slug: string
          source_name?: string | null
          source_url?: string | null
          state_id?: number | null
          updated_at?: string
        }
        Update: {
          categories?: string[]
          city_id?: number | null
          cook_minutes?: number | null
          created_at?: string
          cuisine_id?: number | null
          description?: string | null
          difficulty?: string | null
          food_type?: string
          id?: string
          image_url?: string | null
          is_featured?: boolean
          is_published?: boolean
          meal_types?: string[]
          name?: string
          nutrition?: NonNullable<Json>
          prep_minutes?: number | null
          region_id?: number | null
          servings?: number
          slug?: string
          source_name?: string | null
          source_url?: string | null
          state_id?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipes_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipes_cuisine_id_fkey"
            columns: ["cuisine_id"]
            isOneToOne: false
            referencedRelation: "cuisines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipes_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "food_regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipes_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      regional_dishes: {
        Row: {
          category_id: number
          cooking_method: string | null
          created_at: string
          description: string
          editorial_status: string
          food_type: string
          home_context: string
          id: string
          image_alt: string | null
          image_credit: string | null
          image_license: string | null
          image_source_url: string | null
          image_status: string
          image_url: string | null
          is_published: boolean
          local_name: string | null
          meal_types: string[]
          name: string
          region_id: number
          slug: string
          source_name: string
          source_url: string | null
          staple_ingredients: string[]
          state_id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: number
          cooking_method?: string | null
          created_at?: string
          description: string
          editorial_status?: string
          food_type: string
          home_context: string
          id?: string
          image_alt?: string | null
          image_credit?: string | null
          image_license?: string | null
          image_source_url?: string | null
          image_status?: string
          image_url?: string | null
          is_published?: boolean
          local_name?: string | null
          meal_types?: string[]
          name: string
          region_id: number
          slug: string
          source_name: string
          source_url?: string | null
          staple_ingredients?: string[]
          state_id: number
          updated_at?: string
        }
        Update: {
          category_id?: number
          cooking_method?: string | null
          created_at?: string
          description?: string
          editorial_status?: string
          food_type?: string
          home_context?: string
          id?: string
          image_alt?: string | null
          image_credit?: string | null
          image_license?: string | null
          image_source_url?: string | null
          image_status?: string
          image_url?: string | null
          is_published?: boolean
          local_name?: string | null
          meal_types?: string[]
          name?: string
          region_id?: number
          slug?: string
          source_name?: string
          source_url?: string | null
          staple_ingredients?: string[]
          state_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "regional_dishes_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "dish_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regional_dishes_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "food_regions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "regional_dishes_state_id_fkey"
            columns: ["state_id"]
            isOneToOne: false
            referencedRelation: "states"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_recipes: {
        Row: {
          created_at: string
          recipe_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          recipe_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          recipe_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_recipes_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      states: {
        Row: {
          country_code: string
          created_at: string
          id: number
          is_active: boolean
          is_union_territory: boolean
          name: string
          region_id: number
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          country_code?: string
          created_at?: string
          id?: never
          is_active?: boolean
          is_union_territory?: boolean
          name: string
          region_id: number
          slug: string
          sort_order?: number
        }
        Update: {
          country_code?: string
          created_at?: string
          id?: never
          is_active?: boolean
          is_union_territory?: boolean
          name?: string
          region_id?: number
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "states_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "food_regions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          city_id: number | null
          created_at: string
          display_name: string | null
          excluded_ingredients: string[]
          food_preference: string
          household_size: number
          preferred_categories: string[]
          preferred_cuisine_ids: number[]
          preferred_region_ids: number[]
          preferred_state_ids: number[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city_id?: number | null
          created_at?: string
          display_name?: string | null
          excluded_ingredients?: string[]
          food_preference?: string
          household_size?: number
          preferred_categories?: string[]
          preferred_cuisine_ids?: number[]
          preferred_region_ids?: number[]
          preferred_state_ids?: number[]
          updated_at?: string
          user_id: string
        }
        Update: {
          city_id?: number | null
          created_at?: string
          display_name?: string | null
          excluded_ingredients?: string[]
          food_preference?: string
          household_size?: number
          preferred_categories?: string[]
          preferred_cuisine_ids?: number[]
          preferred_region_ids?: number[]
          preferred_state_ids?: number[]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_household_invitation: { Args: { p_token_hash: string }; Returns: string }
      create_household: { Args: { p_name: string }; Returns: string }
      create_household_invitation: {
        Args: { p_expires_at: string; p_household_id: string; p_invited_email: string; p_role: string; p_token_hash: string }
        Returns: string
      }
      has_household_role: { Args: { p_household_id: string; p_roles: string[] }; Returns: boolean }
      is_household_member: { Args: { p_household_id: string }; Returns: boolean }
      build_grocery_list_from_plan: {
        Args: { p_plan_id: string }
        Returns: string
      }
      save_weekly_meal_plan: {
        Args: {
          p_assignments: Json
          p_end_date: string
          p_servings: number
          p_start_date: string
        }
        Returns: string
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
