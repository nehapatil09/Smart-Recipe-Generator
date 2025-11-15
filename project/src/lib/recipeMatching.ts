import { RecipeWithIngredients, Ingredient } from './supabase';

export interface RecipeMatch {
  recipe: RecipeWithIngredients;
  matchScore: number;
  matchedIngredients: string[];
  missingIngredients: Array<{
    name: string;
    quantity: string;
    isEssential: boolean;
    substitutes: string[];
  }>;
  availableSubstitutes: string[];
}

export function calculateRecipeMatches(
  recipes: RecipeWithIngredients[],
  userIngredients: string[],
  allIngredients: Ingredient[]
): RecipeMatch[] {
  const normalizedUserIngredients = userIngredients.map((ing) =>
    ing.toLowerCase().trim()
  );

  const ingredientMap = new Map(
    allIngredients.map((ing) => [ing.name, ing])
  );

  const matches: RecipeMatch[] = recipes.map((recipe) => {
    const recipeIngredients = recipe.recipe_ingredients || [];
    const totalIngredients = recipeIngredients.length;

    let matchedCount = 0;
    const matchedIngredients: string[] = [];
    const missingIngredients: RecipeMatch['missingIngredients'] = [];
    const availableSubstitutes: string[] = [];

    recipeIngredients.forEach((recipeIng) => {
      const ingredient = recipeIng.ingredients || ingredientMap.get(recipeIng.ingredient_id);
      if (!ingredient) return;

      const ingredientName = ingredient.name.toLowerCase();
      const isMatched = normalizedUserIngredients.some((userIng) =>
        ingredientName.includes(userIng) || userIng.includes(ingredientName)
      );

      if (isMatched) {
        matchedCount++;
        matchedIngredients.push(ingredient.name);
        return;
      }

      const hasSubstitute = ingredient.common_substitutes.some((sub) =>
        normalizedUserIngredients.some((userIng) =>
          sub.toLowerCase().includes(userIng) || userIng.includes(sub.toLowerCase())
        )
      );

      if (hasSubstitute) {
        matchedCount += 0.8;
        availableSubstitutes.push(ingredient.name);
      }

      missingIngredients.push({
        name: ingredient.name,
        quantity: recipeIng.quantity,
        isEssential: recipeIng.is_essential,
        substitutes: ingredient.common_substitutes,
      });
    });

    const essentialCount = recipeIngredients.filter((ing) => ing.is_essential).length;
    const matchedEssentialCount = recipeIngredients.filter((ing) => {
      const ingredient = ing.ingredients || ingredientMap.get(ing.ingredient_id);
      if (!ingredient) return false;
      const ingredientName = ingredient.name.toLowerCase();
      return ing.is_essential && normalizedUserIngredients.some((userIng) =>
        ingredientName.includes(userIng) || userIng.includes(ingredientName)
      );
    }).length;

    const essentialBonus = essentialCount > 0 ? (matchedEssentialCount / essentialCount) * 0.3 : 0;
    const matchScore = totalIngredients > 0
      ? Math.min(100, ((matchedCount / totalIngredients) * 70) + (essentialBonus * 100))
      : 0;

    return {
      recipe,
      matchScore: Math.round(matchScore),
      matchedIngredients,
      missingIngredients,
      availableSubstitutes,
    };
  });

  return matches.sort((a, b) => b.matchScore - a.matchScore);
}

export function filterRecipes(
  matches: RecipeMatch[],
  filters: {
    difficulty?: string[];
    maxCookingTime?: number;
    dietaryTags?: string[];
    minMatchScore?: number;
  }
): RecipeMatch[] {
  let filtered = [...matches];

  if (filters.difficulty && filters.difficulty.length > 0) {
    filtered = filtered.filter((match) =>
      filters.difficulty!.includes(match.recipe.difficulty)
    );
  }

  if (filters.maxCookingTime) {
    filtered = filtered.filter(
      (match) => match.recipe.cooking_time <= filters.maxCookingTime!
    );
  }

  if (filters.dietaryTags && filters.dietaryTags.length > 0) {
    filtered = filtered.filter((match) =>
      filters.dietaryTags!.every((tag) =>
        match.recipe.dietary_tags.includes(tag)
      )
    );
  }

  if (filters.minMatchScore) {
    filtered = filtered.filter((match) => match.matchScore >= filters.minMatchScore!);
  }

  return filtered;
}
