import { Clock, Users, ChefHat, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { RecipeMatch } from '../lib/recipeMatching';
import { useState } from 'react';

interface RecipeCardProps {
  match: RecipeMatch;
}

export default function RecipeCard({ match }: RecipeCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const { recipe, matchScore, matchedIngredients, missingIngredients, availableSubstitutes } = match;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'hard':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-orange-600';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {recipe.image_url && (
        <img
          src={recipe.image_url}
          alt={recipe.name}
          className="w-full h-48 object-cover"
        />
      )}

      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 mb-1">
              {recipe.name}
            </h3>
            <p className="text-sm text-gray-600">{recipe.description}</p>
          </div>
          <div className={`ml-4 text-2xl font-bold ${getMatchScoreColor(matchScore)}`}>
            {matchScore}%
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(recipe.difficulty)}`}>
            {recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)}
          </span>
          {recipe.dietary_tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-200"
            >
              {tag.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{recipe.cooking_time} min</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{recipe.servings} servings</span>
          </div>
          <div className="flex items-center gap-1">
            <ChefHat className="w-4 h-4" />
            <span>{recipe.instructions.length} steps</span>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-700">Matched: </span>
              <span className="text-sm text-gray-600">
                {matchedIngredients.length > 0 ? matchedIngredients.join(', ') : 'None'}
              </span>
            </div>
          </div>

          {availableSubstitutes.length > 0 && (
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-700">Substitutes available: </span>
                <span className="text-sm text-gray-600">{availableSubstitutes.join(', ')}</span>
              </div>
            </div>
          )}

          {missingIngredients.length > 0 && (
            <div className="flex items-start gap-2">
              <XCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-700">Missing: </span>
                <span className="text-sm text-gray-600">
                  {missingIngredients.slice(0, 3).map(ing => ing.name).join(', ')}
                  {missingIngredients.length > 3 && ` +${missingIngredients.length - 3} more`}
                </span>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          {showDetails ? 'Hide Details' : 'View Recipe'}
        </button>

        {showDetails && (
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Instructions</h4>
              <ol className="list-decimal list-inside space-y-1">
                {recipe.instructions.map((step, index) => (
                  <li key={index} className="text-sm text-gray-700">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {missingIngredients.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Missing Ingredients & Substitutes</h4>
                <div className="space-y-2">
                  {missingIngredients.map((ing, index) => (
                    <div key={index} className="text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-700">{ing.name}</span>
                        <span className="text-gray-500">({ing.quantity})</span>
                        {ing.isEssential && (
                          <span className="px-2 py-0.5 bg-red-50 text-red-700 text-xs rounded border border-red-200">
                            Essential
                          </span>
                        )}
                      </div>
                      {ing.substitutes.length > 0 && (
                        <p className="text-gray-600 ml-4">
                          Can substitute: {ing.substitutes.join(', ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Nutritional Info</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-600">Calories: </span>
                  <span className="font-medium text-gray-900">{recipe.nutritional_info.calories}</span>
                </div>
                <div>
                  <span className="text-gray-600">Protein: </span>
                  <span className="font-medium text-gray-900">{recipe.nutritional_info.protein}</span>
                </div>
                <div>
                  <span className="text-gray-600">Carbs: </span>
                  <span className="font-medium text-gray-900">{recipe.nutritional_info.carbs}</span>
                </div>
                <div>
                  <span className="text-gray-600">Fat: </span>
                  <span className="font-medium text-gray-900">{recipe.nutritional_info.fat}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
