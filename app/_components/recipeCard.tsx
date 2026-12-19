"use client";
import Link from "next/link";
import { ingredientName, recipeDescription, recipeName } from "../_lib/localize";
import { RecipeMatch } from "../_lib/types";
import { useLanguage } from "./languageContext";
import { BowlArt } from "./recipeBowl";

interface RecipeCardProps {
  match: RecipeMatch;
  onRemoveFavorite?: (recipeId: string) => void;
}

function getMatchClass(percentage: number): string {
  if (percentage === 100) return "match-full";
  if (percentage >= 50) return "match-half";
  return "match-low";
}

export default function RecipeCard({ match, onRemoveFavorite }: RecipeCardProps) {
  const { language, t } = useLanguage();
  const { recipe, matchPercentage, availableCount, totalCount, missingIngredients } = match;

  const missingNames = missingIngredients
    .slice(0, 3)
    .map((checked) => ingredientName(checked.recipeIngredient.ingredient, language));
  const moreCount = missingIngredients.length - missingNames.length;

  return (
    <div className="card recipe-card">
      <Link href={`/recipes/${recipe._id}`} className="bowl-stage" aria-label={recipeName(recipe, language)}>
        <span className="bowl-scene" aria-hidden />
        <span className="bowl-pot"><BowlArt recipe={recipe} /></span>
      </Link>
      <div className="card-row">
        <span className="badge badge-brown">{t(`category.${recipe.category}`)}</span>
        <span className="muted small">{t("card.ingredientCount", { have: availableCount, total: totalCount })}</span>
      </div>

      <h3>{recipeName(recipe, language)}</h3>
      <p className="muted recipe-description">{recipeDescription(recipe, language)}</p>

      <div className="match-bar">
        <div className={`match-fill ${getMatchClass(matchPercentage)}`} style={{ width: `${matchPercentage}%` }} />
      </div>
      <p className="match-text">{t("card.match", { percent: matchPercentage })}</p>

      {totalCount === 0 ? (
        <p className="muted small">{t("card.noIngredients")}</p>
      ) : missingIngredients.length > 0 ? (
        <p className="muted small">
          {t("card.missing", { names: missingNames.join(", ") })}
          {moreCount > 0 && ` +${moreCount}`}
        </p>
      ) : (
        <p className="success-text small">{t("card.allReady")}</p>
      )}

      <div className="form-actions">
        <Link href={`/recipes/${recipe._id}`} className="btn btn-small">{t("common.details")}</Link>
        {onRemoveFavorite && (
          <button className="btn btn-outline btn-small" onClick={() => onRemoveFavorite(recipe._id)}>
            {t("common.remove")}
          </button>
        )}
      </div>
    </div>
  );
}
