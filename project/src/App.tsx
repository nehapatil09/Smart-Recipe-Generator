import { useState, useEffect } from 'react';
import { ChefHat, Loader2 } from 'lucide-react';
import { supabase, RecipeWithIngredients, Ingredient } from './lib/supabase';
import { calculateRecipeMatches, filterRecipes, RecipeMatch } from './lib/recipeMatching';
import IngredientInput from './components/IngredientInput';
import RecipeFilters from './components/RecipeFilters';
import RecipeCard from './components/RecipeCard';

function App() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<RecipeWithIngredients[]>([]);
  const [allIngredients, setAllIngredients] = useState<Ingredient[]>([]);
  const [matches, setMatches] = useState<RecipeMatch[]>([]);
  const [loading, setLoading] = useState(true);

  const [difficulty, setDifficulty] = useState<string[]>([]);
  const [maxCookingTime, setMaxCookingTime] = useState(120);
  const [dietaryTags, setDietaryTags] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (ingredients.length > 0 && recipes.length > 0) {
      const allMatches = calculateRecipeMatches(recipes, ingredients, allIngredients);
      const filtered = filterRecipes(allMatches, {
        difficulty,
        maxCookingTime,
        dietaryTags,
        minMatchScore: 0,
      });
      setMatches(filtered);
    } else {
      setMatches([]);
    }
  }, [ingredients, recipes, allIngredients, difficulty, maxCookingTime, dietaryTags]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [recipesResult, ingredientsResult] = await Promise.all([
        supabase
          .from('recipes')
          .select(`
            *,
            recipe_ingredients (
              *,
              ingredients (*)
            )
          `),
        supabase.from('ingredients').select('*'),
      ]);

      if (recipesResult.error) throw recipesResult.error;
      if (ingredientsResult.error) throw ingredientsResult.error;

      setRecipes(recipesResult.data as RecipeWithIngredients[]);
      setAllIngredients(ingredientsResult.data as Ingredient[]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <ChefHat className="w-12 h-12 text-orange-600" />
            <h1 className="text-4xl font-bold text-gray-900">Smart Recipe Generator</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Enter your available ingredients and discover delicious recipes you can make right now.
            Get smart suggestions with ingredient substitutions.
          </p>
        </header>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600">Loading recipes...</span>
          </div>
        ) : (
          <div className="space-y-8">
            <IngredientInput
              ingredients={ingredients}
              onIngredientsChange={setIngredients}
            />

            {ingredients.length > 0 && (
              <>
                <RecipeFilters
                  difficulty={difficulty}
                  maxCookingTime={maxCookingTime}
                  dietaryTags={dietaryTags}
                  onDifficultyChange={setDifficulty}
                  onMaxCookingTimeChange={setMaxCookingTime}
                  onDietaryTagsChange={setDietaryTags}
                />

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Recommended Recipes
                    </h2>
                    <span className="text-sm text-gray-600">
                      {matches.length} recipe{matches.length !== 1 ? 's' : ''} found
                    </span>
                  </div>

                  {matches.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {matches.map((match) => (
                        <RecipeCard key={match.recipe.id} match={match} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                      <p className="text-gray-600">
                        No recipes found matching your filters. Try adjusting your preferences.
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}

            {ingredients.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <ChefHat className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Get Started
                </h3>
                <p className="text-gray-600">
                  Add your ingredients above to see recipe recommendations
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <footer className="mt-16 py-8 border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-600">
          <p>Smart Recipe Generator - Reduce food waste, discover new recipes</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
