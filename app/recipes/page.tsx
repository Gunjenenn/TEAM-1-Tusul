"use client";
import { useEffect, useState } from "react";
import { LazyMotion, domAnimation } from "motion/react";
import { pantryApi, recipeApi } from "../_lib/api";
import { pantryToAvailable, recommendRecipes } from "../_lib/recipeMatcher";
import { AvailableIngredient, Ingredient, PantryItem, Recipe } from "../_lib/types";
import { useLanguage } from "../_components/languageContext";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import EmptyState from "../_components/emptyState";
import IngredientSelector from "../_components/ingredientSelector";
import RecipeFilter, { RecipeFilterValues } from "../_components/recipeFilter";
import RecipeGrid from "../_components/recipeGrid";
import { AccentTitle, Eyebrow } from "../_components/accentTitle";

function getSelectableIngredients(recipes: Recipe[], pantryItems: PantryItem[]): Ingredient[] {
  const ingredientsById = recipes.reduce<Record<string, Ingredient>>((result, recipe) => {
    recipe.ingredients.forEach((item) => {
      [item.ingredient, ...item.alternatives].forEach((ingredient) => {
        result[ingredient._id] = ingredient;
      });
    });
    return result;
  }, {});
  pantryItems.forEach((item) => {
    ingredientsById[item.ingredient._id] = item.ingredient;
  });
  return Object.values(ingredientsById);
}

function RecipesContent() {
  const { t } = useLanguage();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filters, setFilters] = useState<RecipeFilterValues>({ searchText: "", category: "all", onlyCookable: false });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([recipeApi.getAll(), pantryApi.getAll()])
      .then(([allRecipes, pantry]) => {
        setRecipes(allRecipes);
        setPantryItems(pantry);
        setSelectedIds(pantryToAvailable(pantry).map((item) => item.ingredientId));
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  const toggleIngredients = (ingredientIds: string[]) => {
    const isSelected = ingredientIds.some((id) => selectedIds.includes(id));
    if (isSelected) {
      setSelectedIds(selectedIds.filter((id) => !ingredientIds.includes(id)));
    } else {
      setSelectedIds([...selectedIds, ...ingredientIds]);
    }
  };

  if (isLoading) return <LoadingState />;

  const fridgeIngredients = pantryToAvailable(pantryItems);
  const availableIngredients: AvailableIngredient[] = selectedIds.map((id) => {
    const fromFridge = fridgeIngredients.find((item) => item.ingredientId === id);
    return fromFridge || { ingredientId: id, quantity: null, unit: "" };
  });

  const visibleMatches = recommendRecipes(recipes, availableIngredients)
    .filter((match) => filters.category === "all" || match.recipe.category === filters.category)
    .filter((match) => !filters.onlyCookable || match.matchPercentage === 100)
    .filter((match) => {
      const text = filters.searchText.toLowerCase();
      return match.recipe.name.toLowerCase().includes(text) || match.recipe.nameEn.toLowerCase().includes(text);
    });

  return (
    <LazyMotion features={domAnimation}>
    <div>
      <Eyebrow>{t("recipes.eyebrow")}</Eyebrow>
      <AccentTitle text={t("recipes.title")} className="page-title" />
      {error && <Notification type="error" message={error} />}

      <IngredientSelector
        ingredients={getSelectableIngredients(recipes, pantryItems)}
        selectedIds={selectedIds}
        onToggle={toggleIngredients}
        onSelectFromFridge={() => setSelectedIds(fridgeIngredients.map((item) => item.ingredientId))}
        onClear={() => setSelectedIds([])}
      />

      <RecipeFilter filters={filters} onChange={setFilters} />

      {visibleMatches.length === 0 ? (
        <EmptyState title={t("recipes.notFound")} description={t("recipes.notFoundHint")} />
      ) : (
        <RecipeGrid matches={visibleMatches} />
      )}
      
    </div>
    </LazyMotion>
  );
}

export default function RecipesPage() {
  return (
    <ProtectedPage>
      <RecipesContent />
    </ProtectedPage>
  );
}
