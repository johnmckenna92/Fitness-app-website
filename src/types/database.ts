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
    PostgrestVersion: "14.18"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      coach_documents: {
        Row: {
          id: string
          trainer_id: string
          client_id: string
          title: string
          category: 'training_plan' | 'nutrition_guide' | 'check_in' | 'protocol' | 'general'
          storage_path: string
          file_name: string
          mime_type: string
          file_size_bytes: number
          viewed_by_client_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          trainer_id: string
          client_id: string
          title: string
          category?: 'training_plan' | 'nutrition_guide' | 'check_in' | 'protocol' | 'general'
          storage_path: string
          file_name: string
          mime_type: string
          file_size_bytes: number
          viewed_by_client_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          trainer_id?: string
          client_id?: string
          title?: string
          category?: 'training_plan' | 'nutrition_guide' | 'check_in' | 'protocol' | 'general'
          storage_path?: string
          file_name?: string
          mime_type?: string
          file_size_bytes?: number
          viewed_by_client_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      coach_qa_messages: {
        Row: {
          id: string
          client_id: string
          trainer_id: string
          sender_id: string
          sender_role: 'client' | 'trainer'
          body: string
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          client_id: string
          trainer_id: string
          sender_id: string
          sender_role: 'client' | 'trainer'
          body: string
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          trainer_id?: string
          sender_id?: string
          sender_role?: 'client' | 'trainer'
          body?: string
          read_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      progress_photo_requests: {
        Row: {
          id: string
          trainer_id: string
          client_id: string
          due_date: string | null
          note: string | null
          status: 'pending' | 'completed' | 'dismissed'
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          trainer_id: string
          client_id: string
          due_date?: string | null
          note?: string | null
          status?: 'pending' | 'completed' | 'dismissed'
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          trainer_id?: string
          client_id?: string
          due_date?: string | null
          note?: string | null
          status?: 'pending' | 'completed' | 'dismissed'
          completed_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      progress_photos: {
        Row: {
          id: string
          user_id: string
          check_in_date: string
          angle: 'front' | 'side' | 'back'
          storage_path: string
          weight_kg: number | null
          shared_with_trainer: boolean
          testimonial_consent: boolean
          shared_updated_at: string | null
          request_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          check_in_date: string
          angle: 'front' | 'side' | 'back'
          storage_path: string
          weight_kg?: number | null
          shared_with_trainer?: boolean
          testimonial_consent?: boolean
          shared_updated_at?: string | null
          request_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          check_in_date?: string
          angle?: 'front' | 'side' | 'back'
          storage_path?: string
          weight_kg?: number | null
          shared_with_trainer?: boolean
          testimonial_consent?: boolean
          shared_updated_at?: string | null
          request_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      monthly_reviews: {
        Row: {
          id: string
          user_id: string
          month_start_date: string
          days_logged: number
          on_track_days: number
          consistency_pct: number
          protein_hit_days: number
          longest_streak_days: number
          avg_calories: number
          avg_protein: number
          strongest_day_label: string | null
          trickiest_day_label: string | null
          weight_start_kg: number | null
          weight_end_kg: number | null
          weight_delta_kg: number | null
          top_meals: Json
          skipped_meals: Json
          next_month_focus: Json
          since_day_one: Json | null
          headline: string | null
          headline_generated_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          month_start_date: string
          days_logged?: number
          on_track_days?: number
          consistency_pct?: number
          protein_hit_days?: number
          longest_streak_days?: number
          avg_calories?: number
          avg_protein?: number
          strongest_day_label?: string | null
          trickiest_day_label?: string | null
          weight_start_kg?: number | null
          weight_end_kg?: number | null
          weight_delta_kg?: number | null
          top_meals?: Json
          skipped_meals?: Json
          next_month_focus?: Json
          since_day_one?: Json | null
          headline?: string | null
          headline_generated_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          month_start_date?: string
          days_logged?: number
          on_track_days?: number
          consistency_pct?: number
          protein_hit_days?: number
          longest_streak_days?: number
          avg_calories?: number
          avg_protein?: number
          strongest_day_label?: string | null
          trickiest_day_label?: string | null
          weight_start_kg?: number | null
          weight_end_kg?: number | null
          weight_delta_kg?: number | null
          top_meals?: Json
          skipped_meals?: Json
          next_month_focus?: Json
          since_day_one?: Json | null
          headline?: string | null
          headline_generated_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_meal_slots: {
        Row: {
          id: string
          user_id: string
          name: string
          base_category: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          calorie_share_pct: number
          sort_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          base_category: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          calorie_share_pct: number
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          base_category?: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          calorie_share_pct?: number
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      daily_activity_summaries: {
        Row: {
          id: string
          user_id: string
          summary_date: string
          steps_total: number
          active_calories_kcal: number
          total_calories_kcal: number | null
          workout_count: number
          workout_minutes: number
          workout_types: string[]
          avg_heart_rate_bpm: number | null
          max_heart_rate_bpm: number | null
          resting_heart_rate_bpm: number | null
          sleep_duration_minutes: number | null
          source_summary: string | null
          synced_at: string
        }
        Insert: {
          id?: string
          user_id: string
          summary_date: string
          steps_total?: number
          active_calories_kcal?: number
          total_calories_kcal?: number | null
          workout_count?: number
          workout_minutes?: number
          workout_types?: string[]
          avg_heart_rate_bpm?: number | null
          max_heart_rate_bpm?: number | null
          resting_heart_rate_bpm?: number | null
          sleep_duration_minutes?: number | null
          source_summary?: string | null
          synced_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          summary_date?: string
          steps_total?: number
          active_calories_kcal?: number
          total_calories_kcal?: number | null
          workout_count?: number
          workout_minutes?: number
          workout_types?: string[]
          avg_heart_rate_bpm?: number | null
          max_heart_rate_bpm?: number | null
          resting_heart_rate_bpm?: number | null
          sleep_duration_minutes?: number | null
          source_summary?: string | null
          synced_at?: string
        }
        Relationships: []
      }
      daily_logs: {
        Row: {
          barcode: string | null
          calories: number
          carbs: number
          fats: number
          food_name: string
          id: string
          logged_at: string
          meal_type: string
          protein: number
          serving_size: number
          user_id: string
        }
        Insert: {
          barcode?: string | null
          calories: number
          carbs: number
          fats: number
          food_name: string
          id?: string
          logged_at?: string
          meal_type: string
          protein: number
          serving_size: number
          user_id: string
        }
        Update: {
          barcode?: string | null
          calories?: number
          carbs?: number
          fats?: number
          food_name?: string
          id?: string
          logged_at?: string
          meal_type?: string
          protein?: number
          serving_size?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          activity_level: string | null
          age: number | null
          avatar_url: string | null
          certification_links: Json | null
          credentials: string[] | null
          full_name: string | null
          goals: string[] | null
          height: number | null
          id: string
          macro_variance: number | null
          meals_per_day: number | null
          pt_notes: string | null
          protocol_notes: string | null
          role: string
          sex: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_status: string | null
          subscription_tier: string | null
          target_calories: number | null
          target_carbs: number | null
          target_fats: number | null
          target_protein: number | null
          trainer_bio: string | null
          coach_check_in_days: number[]
          coach_working_hours: string | null
          account_status: string
          account_number: string | null
          assigned_meal_template_id?: string | null
          client_state: string | null
          self_managed_macros: boolean | null
          trainer_id: string | null
          training_day_mode: string
          training_days: number[]
          dynamic_activity_enabled: boolean
          step_goal: number
          updated_at: string | null
          weight: number | null
          use_custom_layout?: boolean | null
          custom_home_layout?: Json | null
          deleted_at?: string | null
          swipes_today: number
          last_swipe_date: string | null
          trainer_weigh_in_schedule: number[]
          weigh_in_schedule: number[]
          weigh_in_day: number | null
          weigh_in_time: string | null
          trainer_data_sharing_consented_at: string | null
          share_activity_with_coach?: boolean
          is_super_admin: boolean
          is_banned: boolean
          banned_reason: string | null
          trial_tier: 'pro' | 'athlete' | null
          trial_ends_at: string | null
        }
        Insert: {
          activity_level?: string | null
          age?: number | null
          avatar_url?: string | null
          certification_links?: Json | null
          credentials?: string[] | null
          full_name?: string | null
          goals?: string[] | null
          height?: number | null
          id: string
          macro_variance?: number | null
          meals_per_day?: number | null
          pt_notes?: string | null
          protocol_notes?: string | null
          role?: string
          sex?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          target_calories?: number | null
          target_carbs?: number | null
          target_fats?: number | null
          target_protein?: number | null
          trainer_bio?: string | null
          coach_check_in_days?: number[]
          coach_working_hours?: string | null
          account_status?: string
          account_number?: string | null
          client_state?: string | null
          self_managed_macros?: boolean | null
          trainer_id?: string | null
          training_day_mode?: string
          training_days?: number[]
          dynamic_activity_enabled?: boolean
          step_goal?: number
          updated_at?: string | null
          weight?: number | null
          use_custom_layout?: boolean | null
          custom_home_layout?: Json | null
          deleted_at?: string | null
          swipes_today?: number
          last_swipe_date?: string | null
          trainer_weigh_in_schedule?: number[]
          weigh_in_schedule?: number[]
          weigh_in_day?: number | null
          weigh_in_time?: string | null
          trainer_data_sharing_consented_at?: string | null
          is_super_admin?: boolean
          is_banned?: boolean
          banned_reason?: string | null
          trial_tier?: 'pro' | 'athlete' | null
          trial_ends_at?: string | null
        }
        Update: {
          activity_level?: string | null
          age?: number | null
          avatar_url?: string | null
          certification_links?: Json | null
          credentials?: string[] | null
          full_name?: string | null
          goals?: string[] | null
          height?: number | null
          id?: string
          macro_variance?: number | null
          meals_per_day?: number | null
          pt_notes?: string | null
          protocol_notes?: string | null
          role?: string
          sex?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string | null
          subscription_tier?: string | null
          target_calories?: number | null
          target_carbs?: number | null
          target_fats?: number | null
          target_protein?: number | null
          trainer_bio?: string | null
          coach_check_in_days?: number[]
          coach_working_hours?: string | null
          account_status?: string
          account_number?: string | null
          client_state?: string | null
          self_managed_macros?: boolean | null
          trainer_id?: string | null
          training_day_mode?: string
          training_days?: number[]
          dynamic_activity_enabled?: boolean
          step_goal?: number
          updated_at?: string | null
          weight?: number | null
          use_custom_layout?: boolean | null
          custom_home_layout?: Json | null
          deleted_at?: string | null
          swipes_today?: number
          last_swipe_date?: string | null
          trainer_weigh_in_schedule?: number[]
          weigh_in_schedule?: number[]
          weigh_in_day?: number | null
          weigh_in_time?: string | null
          trainer_data_sharing_consented_at?: string | null
          is_super_admin?: boolean
          is_banned?: boolean
          banned_reason?: string | null
          trial_tier?: 'pro' | 'athlete' | null
          trial_ends_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          allergens: string[]
          calories: number | null
          carbs: number | null
          cholesterol: number | null
          cook_time: string | null
          description: string | null
          fats: number | null
          fiber: number | null
          has_valid_image: boolean | null
          id: number
          image_type: string | null
          image_url: string | null
          images: Json | null
          ingredient_quantities: Json | null
          ingredients: Json | null
          instructions: Json | null
          is_community: boolean
          meal_types: string[]
          moderation_status: string
          prep_time: string | null
          protein: number | null
          saturated_fats: number | null
          servings: number | null
          slug: string | null
          sodium: number | null
          source: string
          sugar: number | null
          tags: string[]
          title: string
          total_time: string | null
          updated_at: string
          user_id: string | null
          visibility: string | null
          fatsecret_recipe_id: string | null
        }
        Insert: {
          allergens?: string[]
          calories?: number | null
          carbs?: number | null
          cholesterol?: number | null
          cook_time?: string | null
          description?: string | null
          fats?: number | null
          fiber?: number | null
          has_valid_image?: boolean | null
          id?: number
          image_type?: string | null
          image_url?: string | null
          images?: Json | null
          ingredient_quantities?: Json | null
          ingredients?: Json | null
          instructions?: Json | null
          is_community?: boolean
          meal_types?: string[]
          moderation_status?: string
          prep_time?: string | null
          protein?: number | null
          saturated_fats?: number | null
          servings?: number | null
          slug?: string | null
          sodium?: number | null
          source?: string
          sugar?: number | null
          tags?: string[]
          title: string
          total_time?: string | null
          updated_at?: string
          user_id?: string | null
          visibility?: string | null
          fatsecret_recipe_id?: string | null
        }
        Update: {
          allergens?: string[]
          calories?: number | null
          carbs?: number | null
          cholesterol?: number | null
          cook_time?: string | null
          description?: string | null
          fats?: number | null
          fiber?: number | null
          has_valid_image?: boolean | null
          id?: number
          image_type?: string | null
          image_url?: string | null
          images?: Json | null
          ingredient_quantities?: Json | null
          ingredients?: Json | null
          instructions?: Json | null
          is_community?: boolean
          meal_types?: string[]
          moderation_status?: string
          prep_time?: string | null
          protein?: number | null
          saturated_fats?: number | null
          servings?: number | null
          slug?: string | null
          sodium?: number | null
          source?: string
          sugar?: number | null
          tags?: string[]
          title?: string
          total_time?: string | null
          updated_at?: string
          user_id?: string | null
          visibility?: string | null
          fatsecret_recipe_id?: string | null
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          disliked_ingredients: string[] | null
          disliked_recipe_ids: string[] | null
          disliked_tags: string[] | null
          liked_ingredients: string[] | null
          liked_recipe_ids: string[] | null
          liked_tags: string[] | null
          look_alike_dictionary: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          disliked_ingredients?: string[] | null
          disliked_recipe_ids?: string[] | null
          disliked_tags?: string[] | null
          liked_ingredients?: string[] | null
          liked_recipe_ids?: string[] | null
          liked_tags?: string[] | null
          look_alike_dictionary?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          disliked_ingredients?: string[] | null
          disliked_recipe_ids?: string[] | null
          disliked_tags?: string[] | null
          liked_ingredients?: string[] | null
          liked_recipe_ids?: string[] | null
          liked_tags?: string[] | null
          look_alike_dictionary?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      coach_meal_templates: {
        Row: {
          id: string
          trainer_id: string
          title: string
          description: string | null
          target_calories: number | null
          target_protein: number | null
          target_carbs: number | null
          target_fats: number | null
          training_day_slots: Json
          rest_day_slots: Json
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          trainer_id: string
          title: string
          description?: string | null
          target_calories?: number | null
          target_protein?: number | null
          target_carbs?: number | null
          target_fats?: number | null
          training_day_slots?: Json
          rest_day_slots?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          trainer_id?: string
          title?: string
          description?: string | null
          target_calories?: number | null
          target_protein?: number | null
          target_carbs?: number | null
          target_fats?: number | null
          training_day_slots?: Json
          rest_day_slots?: Json
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      client_daily_meal_instances: {
        Row: {
          id: string
          user_id: string
          trainer_id: string | null
          template_id: string | null
          instance_date: string
          is_training_day: boolean
          target_calories: number
          target_protein: number
          target_carbs: number
          target_fats: number
          slots: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          trainer_id?: string | null
          template_id?: string | null
          instance_date: string
          is_training_day?: boolean
          target_calories?: number
          target_protein?: number
          target_carbs?: number
          target_fats?: number
          slots?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          trainer_id?: string | null
          template_id?: string | null
          instance_date?: string
          is_training_day?: boolean
          target_calories?: number
          target_protein?: number
          target_carbs?: number
          target_fats?: number
          slots?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      shopping_lists: {
        Row: {
          adherence_rate: number | null
          checked_items: number | null
          created_at: string | null
          id: string
          raw_ingredients: string[] | null
          sections: Json | null
          total_items: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          adherence_rate?: number | null
          checked_items?: number | null
          created_at?: string | null
          id?: string
          raw_ingredients?: string[] | null
          sections?: Json | null
          total_items?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          adherence_rate?: number | null
          checked_items?: number | null
          created_at?: string | null
          id?: string
          raw_ingredients?: string[] | null
          sections?: Json | null
          total_items?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_lists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      shopping_list_history: {
        Row: {
          adherence_rate: number | null
          checked_items: number | null
          created_at: string | null
          id: string
          raw_ingredients: string[] | null
          sections: Json | null
          title: string
          total_items: number | null
          user_id: string
        }
        Insert: {
          adherence_rate?: number | null
          checked_items?: number | null
          created_at?: string | null
          id?: string
          raw_ingredients?: string[] | null
          sections?: Json | null
          title: string
          total_items?: number | null
          user_id: string
        }
        Update: {
          adherence_rate?: number | null
          checked_items?: number | null
          created_at?: string | null
          id?: string
          raw_ingredients?: string[] | null
          sections?: Json | null
          title?: string
          total_items?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shopping_list_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      chat_sessions: {
        Row: {
          created_at: string | null
          id: string
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          title?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string | null
          id: string
          role: string
          session_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          role: string
          session_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          role?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      trainer_licenses: {
        Row: {
          id: string
          trainer_id: string
          tier: string
          max_clients: number
          add_ons: Json
          billing_cycle: string | null
          is_active: boolean
          expires_at: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          trainer_id: string
          tier?: string
          max_clients?: number
          add_ons?: Json
          billing_cycle?: string | null
          is_active?: boolean
          expires_at?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          trainer_id?: string
          tier?: string
          max_clients?: number
          add_ons?: Json
          billing_cycle?: string | null
          is_active?: boolean
          expires_at?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trainer_licenses_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      trainer_ui_configs: {
        Row: {
          id: string
          trainer_id: string
          home_layout: Json
          updated_at: string | null
        }
        Insert: {
          id?: string
          trainer_id: string
          home_layout?: Json
          updated_at?: string | null
        }
        Update: {
          id?: string
          trainer_id?: string
          home_layout?: Json
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trainer_ui_configs_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      client_health_metrics: {
        Row: {
          id: string
          user_id: string
          date: string
          steps_rag: string
          synced_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          steps_rag: string
          synced_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          steps_rag?: string
          synced_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_health_metrics_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      trainer_invites: {
        Row: {
          id: string
          trainer_id: string
          invite_code: string
          status: string
          used_by_id: string | null
          used_at: string | null
          expires_at: string
          created_at: string | null
        }
        Insert: {
          id?: string
          trainer_id: string
          invite_code: string
          status?: string
          used_by_id?: string | null
          used_at?: string | null
          expires_at: string
          created_at?: string | null
        }
        Update: {
          id?: string
          trainer_id?: string
          invite_code?: string
          status?: string
          used_by_id?: string | null
          used_at?: string | null
          expires_at?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trainer_invites_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      client_achievements: {
        Row: {
          id: string
          user_id: string
          achievement_type: string
          title: string
          description: string | null
          server_verified: boolean
          metadata: Json | null
          earned_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          achievement_type: string
          title: string
          description?: string | null
          server_verified?: boolean
          metadata?: Json | null
          earned_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          achievement_type?: string
          title?: string
          description?: string | null
          server_verified?: boolean
          metadata?: Json | null
          earned_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      ai_roster_summaries: {
        Row: {
          id: string
          trainer_id: string
          summary_period_start: string
          summary_period_end: string
          metrics_overview: Json
          ai_summary_text: string
          action_items: Json | null
          generated_at: string | null
        }
        Insert: {
          id?: string
          trainer_id: string
          summary_period_start: string
          summary_period_end: string
          metrics_overview?: Json
          ai_summary_text: string
          action_items?: Json | null
          generated_at?: string | null
        }
        Update: {
          id?: string
          trainer_id?: string
          summary_period_start?: string
          summary_period_end?: string
          metrics_overview?: Json
          ai_summary_text?: string
          action_items?: Json | null
          generated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_roster_summaries_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      ideas_hub: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string
          dedup_group_id: string | null
          category: string
          upvotes_count: number
          status: string
          ai_similarity_score: number | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description: string
          dedup_group_id?: string | null
          category?: string
          upvotes_count?: number
          status?: string
          ai_similarity_score?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string
          dedup_group_id?: string | null
          category?: string
          upvotes_count?: number
          status?: string
          ai_similarity_score?: number | null
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ideas_hub_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      ideas_hub_votes: {
        Row: {
          idea_id: string
          user_id: string
          created_at: string | null
        }
        Insert: {
          idea_id: string
          user_id: string
          created_at?: string | null
        }
        Update: {
          idea_id?: string
          user_id?: string
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ideas_hub_votes_idea_id_fkey"
            columns: ["idea_id"]
            isOneToOne: false
            referencedRelation: "ideas_hub"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ideas_hub_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      support_tickets: {
        Row: {
          id: string
          user_id: string
          subject: string
          message: string
          ai_reply: string | null
          status: string
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          subject: string
          message: string
          ai_reply?: string | null
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          subject?: string
          message?: string
          ai_reply?: string | null
          status?: string
          created_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          message: string
          action_payload: Json | null
          deep_link: string | null
          is_read: boolean
          created_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          message: string
          action_payload?: Json | null
          deep_link?: string | null
          is_read?: boolean
          created_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          message?: string
          action_payload?: Json | null
          deep_link?: string | null
          is_read?: boolean
          created_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      weight_logs: {
        Row: {
          id: string
          user_id: string
          weight_kg: number
          logged_at: string
        }
        Insert: {
          id?: string
          user_id: string
          weight_kg: number
          logged_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          weight_kg?: number
          logged_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "weight_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      system_config: {
        Row: {
          key: string
          value: Json
          updated_at: string
        }
        Insert: {
          key: string
          value: Json
          updated_at?: string
        }
        Update: {
          key?: string
          value?: Json
          updated_at?: string
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          id: string
          admin_id: string
          action: string
          target_user_id: string | null
          details: Json
          created_at: string
        }
        Insert: {
          id?: string
          admin_id: string
          action: string
          target_user_id?: string | null
          details?: Json
          created_at?: string
        }
        Update: {
          id?: string
          admin_id?: string
          action?: string
          target_user_id?: string | null
          details?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_logs_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_audit_logs_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      ai_usage_daily: {
        Row: {
          user_id: string
          usage_date: string
          feature: string
          count: number
          updated_at: string
        }
        Insert: {
          user_id: string
          usage_date?: string
          feature: string
          count?: number
          updated_at?: string
        }
        Update: {
          user_id?: string
          usage_date?: string
          feature?: string
          count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_daily_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      mark_coach_documents_viewed: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mark_coach_qa_read: {
        Args: { p_client_id?: string }
        Returns: undefined
      }
      record_swipe: {
        Args: { p_recipe_id: number; p_action: string }
        Returns: Json
      }
      get_recipe_recommendations: {
        Args: { p_limit?: number }
        Returns: {
          allergens: string[]
          calories: number | null
          carbs: number | null
          cholesterol: number | null
          cook_time: string | null
          description: string | null
          fats: number | null
          fiber: number | null
          has_valid_image: boolean | null
          id: number
          image_url: string | null
          images: Json | null
          ingredient_quantities: Json | null
          ingredients: Json | null
          instructions: Json | null
          match_score: number
          meal_types: string[]
          prep_time: string | null
          protein: number | null
          saturated_fats: number | null
          servings: number | null
          slug: string | null
          sodium: number | null
          source: string
          sugar: number | null
          tags: string[]
          title: string
          total_time: string | null
        }[]
      }
      match_recipes_vector: {
        Args: { p_user_id?: string; p_limit?: number; p_threshold?: number }
        Returns: {
          allergens: string[]
          calories: number | null
          carbs: number | null
          cholesterol: number | null
          cook_time: string | null
          description: string | null
          fats: number | null
          fiber: number | null
          has_valid_image: boolean | null
          id: number
          image_url: string | null
          images: Json | null
          ingredient_quantities: Json | null
          ingredients: Json | null
          instructions: Json | null
          meal_types: string[]
          prep_time: string | null
          protein: number | null
          saturated_fats: number | null
          servings: number | null
          similarity: number
          slug: string | null
          sodium: number | null
          source: string
          sugar: number | null
          tags: string[]
          title: string
          total_time: string | null
        }[]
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const


export type Profile = Database['public']['Tables']['profiles']['Row']
export type DailyLog = Database['public']['Tables']['daily_logs']['Row']
export type Recipe = Database['public']['Tables']['recipes']['Row']
export type UserPreferences = Database['public']['Tables']['user_preferences']['Row']
export type ShoppingList = Database['public']['Tables']['shopping_lists']['Row']
export type ShoppingListHistory = Database['public']['Tables']['shopping_list_history']['Row']
export type ChatSession = Database['public']['Tables']['chat_sessions']['Row']
export type ChatMessage = Database['public']['Tables']['chat_messages']['Row']
export type WeightLog = Database['public']['Tables']['weight_logs']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']
export type UserRole = 'client' | 'trainer' | string
export interface CertificationLink {
  title: string
  url: string
}

export type TrainerAddonSuiteKey =
  | 'smart_kitchen'
  | 'coach_automation'
  | 'adaptive_performance'

export type LegacyTrainerAddonKey =
  | 'smart_label_scanner'
  | 'web_recipe_importer'
  | 'cooking_mode'
  | 'ai_meal_planner'
  | 'grocery_analytics'
  | 'telemetry_flags'
  | 'push_triggers'
  | 'intelligent_coach_chat'
  | 'adaptive_training_blueprint'
  | 'dynamic_activity_level'

export type TrainerAddonKey = TrainerAddonSuiteKey | LegacyTrainerAddonKey


