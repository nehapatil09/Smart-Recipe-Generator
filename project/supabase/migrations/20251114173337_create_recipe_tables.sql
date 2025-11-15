/*
  # Smart Recipe Generator Database Schema

  ## Overview
  Creates tables for recipes, ingredients, dietary preferences, and user interactions.

  ## Tables Created
  
  ### 1. recipes
  - `id` (uuid, primary key) - Unique recipe identifier
  - `name` (text) - Recipe name
  - `description` (text) - Brief description
  - `difficulty` (text) - easy, medium, hard
  - `cooking_time` (integer) - Time in minutes
  - `servings` (integer) - Number of servings
  - `instructions` (jsonb) - Array of step-by-step instructions
  - `nutritional_info` (jsonb) - Calories, protein, carbs, fat, etc.
  - `dietary_tags` (text array) - vegetarian, vegan, gluten-free, dairy-free, etc.
  - `image_url` (text) - Recipe image URL
  - `created_at` (timestamptz) - Creation timestamp

  ### 2. ingredients
  - `id` (uuid, primary key) - Unique ingredient identifier
  - `name` (text) - Ingredient name (normalized, lowercase)
  - `category` (text) - produce, protein, dairy, grains, spices, etc.
  - `common_substitutes` (text array) - Alternative ingredients
  - `created_at` (timestamptz) - Creation timestamp

  ### 3. recipe_ingredients
  - `id` (uuid, primary key) - Unique identifier
  - `recipe_id` (uuid) - Foreign key to recipes
  - `ingredient_id` (uuid) - Foreign key to ingredients
  - `quantity` (text) - Amount needed (e.g., "2 cups", "3 cloves")
  - `is_essential` (boolean) - Whether ingredient is critical to recipe
  - `created_at` (timestamptz) - Creation timestamp

  ## Security
  - All tables have RLS enabled
  - Public read access for recipes and ingredients (read-only app)
  - No authentication required for browsing recipes

  ## Indexes
  - Recipe name and dietary tags for filtering
  - Ingredient name for quick lookups
  - Recipe-ingredient relationships for matching algorithm
*/

CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  cooking_time integer NOT NULL,
  servings integer NOT NULL DEFAULT 4,
  instructions jsonb NOT NULL DEFAULT '[]'::jsonb,
  nutritional_info jsonb DEFAULT '{}'::jsonb,
  dietary_tags text[] DEFAULT ARRAY[]::text[],
  image_url text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  category text NOT NULL,
  common_substitutes text[] DEFAULT ARRAY[]::text[],
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_id uuid NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
  quantity text NOT NULL,
  is_essential boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(recipe_id, ingredient_id)
);

CREATE INDEX IF NOT EXISTS idx_recipes_difficulty ON recipes(difficulty);
CREATE INDEX IF NOT EXISTS idx_recipes_cooking_time ON recipes(cooking_time);
CREATE INDEX IF NOT EXISTS idx_recipes_dietary_tags ON recipes USING gin(dietary_tags);
CREATE INDEX IF NOT EXISTS idx_ingredients_name ON ingredients(name);
CREATE INDEX IF NOT EXISTS idx_ingredients_category ON ingredients(category);
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_recipe ON recipe_ingredients(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_ingredient ON recipe_ingredients(ingredient_id);

ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to recipes"
  ON recipes FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Public read access to ingredients"
  ON ingredients FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Public read access to recipe_ingredients"
  ON recipe_ingredients FOR SELECT
  TO anon
  USING (true);
