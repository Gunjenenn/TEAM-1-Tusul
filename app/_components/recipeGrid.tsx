import { RecipeMatch } from "../_lib/types";
import RecipeCard from "./recipeCard";

interface RecipeGridProps {
  matches: RecipeMatch[];
  onRemoveFavorite?: (recipeId: string) => void;
}

export default function RecipeGrid({ matches, onRemoveFavorite }: RecipeGridProps) {
  return (
    <div className="grid">
      {matches.map((match) => (
        <RecipeCard key={match.recipe._id} match={match} onRemoveFavorite={onRemoveFavorite} />
      ))}
    </div>
  );
}
