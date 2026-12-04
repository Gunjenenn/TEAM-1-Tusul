"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { favoriteApi, mealPlanApi, pantryApi, recipeApi, shoppingApi } from "../../_lib/api";
import { MEAL_TYPES } from "../../_lib/constants";
import { getTodayString } from "../../_lib/format";
import { formatAmount, ingredientName, recipeDescription, recipeInstructions, recipeName } from "../../_lib/localize";
import { getAmountToBuy, matchRecipe, pantryToAvailable } from "../../_lib/recipeMatcher";
import { TranslationKey } from "../../_lib/translations";
import { CheckedIngredient, IngredientStatus, MealType, PageMessage, PantryItem, Recipe } from "../../_lib/types";
import { useLanguage } from "../../_components/languageContext";
import ProtectedPage from "../../_components/protectedPage";
import LoadingState from "../../_components/loadingState";
import Notification from "../../_components/notification";
import EmptyState from "../../_components/emptyState";

const STATUS_BADGES: Record<IngredientStatus, { labelKey: TranslationKey; className: string }> = {
  available: { labelKey: "recipe.have", className: "badge badge-green" },
  notEnough: { labelKey: "recipe.notEnough", className: "badge badge-yellow" },
  missing: { labelKey: "recipe.missing", className: "badge badge-red" },
};

function IngredientRow({ checked }: { checked: CheckedIngredient }) {
  const { language, t } = useLanguage();
  const { recipeIngredient, status, usedIngredient } = checked;
  const badge = STATUS_BADGES[status];
  const mainName = ingredientName(recipeIngredient.ingredient, language);

  const isAlternative = usedIngredient !== null && usedIngredient._id !== recipeIngredient.ingredient._id;

  const alternativeNames = recipeIngredient.alternatives
    .map((alternative) => ingredientName(alternative, language))
    .filter((name, index, names) => name !== mainName && names.indexOf(name) === index);

  const requiredAmount = recipeIngredient.quantity === null
    ? t("recipe.toTaste")
    : formatAmount(recipeIngredient.quantity, recipeIngredient.unit, language);

  return (
    <li className="ingredient-status">
      <div>
        <strong>{mainName}</strong> <span className="muted">{requiredAmount}</span>
        {alternativeNames.length > 0 && (
          <p className="muted small">{t("recipe.canReplace", { names: alternativeNames.join(", ") })}</p>
        )}
        {isAlternative && (
          <p className="success-text small">{t("recipe.youHave", { name: ingredientName(usedIngredient, language) })}</p>
        )}
        {checked.haveQuantity !== null && status === "notEnough" && (
          <p className="muted small">
            {t("recipe.youHaveAmount", { amount: formatAmount(checked.haveQuantity, checked.haveUnit, language) })}
          </p>
        )}
      </div>
      <span className={badge.className}>{t(badge.labelKey)}</span>
    </li>
  );
}

function RecipeDetailContent() {
  const { language, t } = useLanguage();
  const params = useParams<{ id: string }>();
  const recipeId = params.id;

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [hasAddedMissing, setHasAddedMissing] = useState(false);
  const [planDate, setPlanDate] = useState(getTodayString());
  const [planMealType, setPlanMealType] = useState<MealType>("lunch");
  const [message, setMessage] = useState<PageMessage | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [recipeData, pantry, favorites] = await Promise.all([
          recipeApi.getById(recipeId),
          pantryApi.getAll(),
          favoriteApi.getAll(),
        ]);
        setRecipe(recipeData);
        setPantryItems(pantry);
        setIsFavorite(favorites.some((favorite) => favorite.recipe._id === recipeId));
      } catch (err) {
        setMessage({ type: "error", text: (err as Error).message });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [recipeId]);

  if (isLoading) return <LoadingState />;
  if (!recipe) {
    return <EmptyState title={t("recipes.notFound")} linkHref="/recipes" linkText={t("recipe.back")} />;
  }

  const match = matchRecipe(recipe, pantryToAvailable(pantryItems));
  const steps = recipeInstructions(recipe, language);

  const addMissingToShoppingList = async () => {
    setIsAdding(true);
    try {
      for (const checked of match.missingIngredients) {
        const amount = getAmountToBuy(checked);
        await shoppingApi.add(checked.recipeIngredient.ingredient._id, amount.quantity, amount.unit);
      }
      setHasAddedMissing(true);
      setMessage({ type: "success", text: t("fridge.addedToList", { count: match.missingIngredients.length }) });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    } finally {
      setIsAdding(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await favoriteApi.remove(recipe._id);
      } else {
        await favoriteApi.add(recipe._id);
      }
      setIsFavorite(!isFavorite);
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  const addToMealPlan = async () => {
    try {
      await mealPlanApi.add(recipe._id, planDate, planMealType);
      setMessage({ type: "success", text: `${t("recipe.planAdded")} (${planDate}, ${t(`mealType.${planMealType}`)})` });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  let addButtonText = t("recipe.addMissing", { count: match.missingIngredients.length });
  if (isAdding) addButtonText = t("recipe.adding");
  if (hasAddedMissing) addButtonText = t("recipe.added");

  return (
    <div>
      <p><Link href="/recipes" className="muted">{t("recipe.back")}</Link></p>

      <div className="card-row">
        <div>
          <span className="badge badge-brown">{t(`category.${recipe.category}`)}</span>
          <h1>{recipeName(recipe, language)}</h1>
        </div>
        <button className={isFavorite ? "btn" : "btn btn-outline"} onClick={toggleFavorite}>
          {isFavorite ? t("recipe.saved") : t("recipe.save")}
        </button>
      </div>
      <p className="page-intro">{recipeDescription(recipe, language)}</p>

      {message && <Notification type={message.type} message={message.text} onClose={() => setMessage(null)} />}

      <div className="two-columns">
        <section className="card">
          <div className="card-row">
            <h2>{t("recipe.ingredients")}</h2>
            <span className="match-text">
              {t("card.match", { percent: match.matchPercentage })} ({match.availableCount}/{match.totalCount})
            </span>
          </div>
          <ul className="list">
            {match.checkedIngredients.map((checked) => (
              <IngredientRow key={checked.recipeIngredient._id} checked={checked} />
            ))}
          </ul>

          {match.missingIngredients.length > 0 ? (
            <div className="form-actions">
              <button className="btn btn-green" disabled={isAdding || hasAddedMissing} onClick={addMissingToShoppingList}>
                {addButtonText}
              </button>
              {hasAddedMissing && <Link href="/shopping_list" className="btn btn-outline">{t("recipe.goShopping")}</Link>}
            </div>
          ) : (
            <Notification type="success" message={t("recipe.readyToCook")} />
          )}
        </section>

        <section>
          <h2>{t("recipe.steps")}</h2>
          {steps.length === 0 ? (
            <p className="muted">{t("recipe.noTranslation")}</p>
          ) : (
            <ol className="steps">
              {steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          )}

          <h2>{t("recipe.addPlan")}</h2>
          <div className="card ingredient-form">
            <label>
              {t("recipe.date")}
              <input type="date" className="input" value={planDate} onChange={(event) => setPlanDate(event.target.value)} />
            </label>
            <label>
              {t("recipe.mealTime")}
              <select className="input" value={planMealType} onChange={(event) => setPlanMealType(event.target.value as MealType)}>
                {MEAL_TYPES.map((mealType) => (
                  <option key={mealType} value={mealType}>{t(`mealType.${mealType}`)}</option>
                ))}
              </select>
            </label>
            <div className="form-actions">
              <button className="btn" onClick={addToMealPlan}>{t("recipe.addPlan")}</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function RecipeDetailPage() {
  return (
    <ProtectedPage>
      <RecipeDetailContent />
    </ProtectedPage>
  );
}
