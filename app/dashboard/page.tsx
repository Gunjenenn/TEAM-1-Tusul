"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { pantryApi, recipeApi, shoppingApi } from "../_lib/api";
import { formatAmount, ingredientName } from "../_lib/localize";
import { pantryToAvailable, recommendRecipes } from "../_lib/recipeMatcher";
import { PantryItem, Recipe, ShoppingListItem } from "../_lib/types";
import { useLanguage } from "../_components/languageContext";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import RecipeGrid from "../_components/recipeGrid";
import EmptyState from "../_components/emptyState";

function DashboardContent() {
  const { language, t } = useLanguage();
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [shoppingItems, setShoppingItems] = useState<ShoppingListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [pantry, allRecipes, shopping] = await Promise.all([
          pantryApi.getAll(),
          recipeApi.getAll(),
          shoppingApi.getAll(),
        ]);
        setPantryItems(pantry);
        setRecipes(allRecipes);
        setShoppingItems(shopping);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  if (isLoading) return <LoadingState />;

  const itemsToBuy = shoppingItems.filter((item) => !item.isPurchased);
  const allMatches = recommendRecipes(recipes, pantryToAvailable(pantryItems));
  const topMatches = allMatches.slice(0, 3);
  const cookableCount = allMatches.filter((match) => match.matchPercentage === 100).length;

  return (
    <div>
      <h1>{t("dashboard.title")}</h1>
      {error && <Notification type="error" message={error} />}

      <div className="stats">
        <div className="card"><p className="muted">{t("dashboard.inFridge")}</p><p className="stat-value">{pantryToAvailable(pantryItems).length}</p></div>
        <div className="card"><p className="muted">{t("dashboard.toBuy")}</p><p className="stat-value">{itemsToBuy.length}</p></div>
        <div className="card"><p className="muted">{t("dashboard.canCook")}</p><p className="stat-value">{cookableCount}</p></div>
      </div>

      <div className="card-row">
        <h2>{t("dashboard.shoppingTitle")}</h2>
        {itemsToBuy.length > 0 && <Link href="/shopping_list" className="muted small">{t("dashboard.seeAll")}</Link>}
      </div>
      {itemsToBuy.length === 0 ? (
        <p className="muted">{t("dashboard.nothingToBuy")}</p>
      ) : (
        <ul className="list">
          {itemsToBuy.slice(0, 5).map((item) => (
            <li key={item._id} className="list-row">
              <span>{ingredientName(item.ingredient, language)}</span>
              <span className="muted">{formatAmount(item.quantity, item.unit, language)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2>{t("dashboard.suggested")}</h2>
      {pantryItems.length === 0 ? (
        <EmptyState title={t("fridge.empty")} linkHref="/ingredients" linkText={t("fridge.addIngredients")} />
      ) : (
        <>
          <RecipeGrid matches={topMatches} />
          <p className="form-actions">
            <Link href="/recipes" className="btn btn-outline">{t("dashboard.allRecipes")}</Link>
          </p>
        </>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedPage>
      <DashboardContent />
    </ProtectedPage>
  );
}
