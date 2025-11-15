import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Recipe {
  id: string;
  name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  cooking_time: number;
  servings: number;
  instructions: string[];
  nutritional_info: {
    calories: number;
    protein: string;
    carbs: string;
    fat: string;
  };
  dietary_tags: string[];
  image_url?: string;
  created_at: string;
}

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  common_substitutes: string[];
  created_at: string;
}

export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  ingredient_id: string;
  quantity: string;
  is_essential: boolean;
  created_at: string;
  ingredients?: Ingredient;
}

export interface RecipeWithIngredients extends Recipe {
  recipe_ingredients: RecipeIngredient[];
}
