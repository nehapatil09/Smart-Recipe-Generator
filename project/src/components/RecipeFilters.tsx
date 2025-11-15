import { Filter } from 'lucide-react';

interface RecipeFiltersProps {
  difficulty: string[];
  maxCookingTime: number;
  dietaryTags: string[];
  onDifficultyChange: (difficulty: string[]) => void;
  onMaxCookingTimeChange: (time: number) => void;
  onDietaryTagsChange: (tags: string[]) => void;
}

const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard'];
const DIETARY_OPTIONS = [
  'vegetarian',
  'vegan',
  'gluten-free',
  'dairy-free',
  'high-protein',
];

export default function RecipeFilters({
  difficulty,
  maxCookingTime,
  dietaryTags,
  onDifficultyChange,
  onMaxCookingTimeChange,
  onDietaryTagsChange,
}: RecipeFiltersProps) {
  const toggleDifficulty = (level: string) => {
    if (difficulty.includes(level)) {
      onDifficultyChange(difficulty.filter((d) => d !== level));
    } else {
      onDifficultyChange([...difficulty, level]);
    }
  };

  const toggleDietaryTag = (tag: string) => {
    if (dietaryTags.includes(tag)) {
      onDietaryTagsChange(dietaryTags.filter((t) => t !== tag));
    } else {
      onDietaryTagsChange([...dietaryTags, tag]);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-gray-700" />
        <h2 className="text-xl font-semibold text-gray-900">Filters</h2>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulty
          </label>
          <div className="flex flex-wrap gap-2">
            {DIFFICULTY_OPTIONS.map((level) => (
              <button
                key={level}
                onClick={() => toggleDifficulty(level)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  difficulty.includes(level)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Max Cooking Time: {maxCookingTime} minutes
          </label>
          <input
            type="range"
            min="10"
            max="120"
            step="5"
            value={maxCookingTime}
            onChange={(e) => onMaxCookingTimeChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>10 min</span>
            <span>120 min</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dietary Preferences
          </label>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleDietaryTag(tag)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  dietaryTags.includes(tag)
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tag.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
