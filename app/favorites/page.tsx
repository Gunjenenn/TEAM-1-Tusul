"use client";
import { useEffect, useState } from "react";
import { favoriteApi, pantryApi } from "../_lib/api";
import { matchRecipe, pantryToAvailable } from "../_lib/recipeMatcher";
import { Favorite, PantryItem } from "../_lib/types";
import { useLanguage } from "../_components/languageContext";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import EmptyState from "../_components/emptyState";
import RecipeGrid from "../_components/recipeGrid";
import { AccentTitle } from "../_components/accentTitle";

function FavoritesContent() {
  const { t } = useLanguage();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([favoriteApi.getAll(), pantryApi.getAll()])
      .then(([savedFavorites, pantry]) => {
        setFavorites(savedFavorites);
        setPantryItems(pantry);
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  const handleRemove = async (recipeId: string) => {
    try {
      await favoriteApi.remove(recipeId);
      setFavorites(favorites.filter((favorite) => favorite.recipe._id !== recipeId));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (isLoading) return <LoadingState />;

  const available = pantryToAvailable(pantryItems);
  const matches = favorites.map((favorite) => matchRecipe(favorite.recipe, available));

  return (
    <div>
      <AccentTitle text={t("favorites.title")} className="page-title" />
      {error && <Notification type="error" message={error} />}

      {matches.length === 0 ? (
        <EmptyState title={t("favorites.empty")} linkHref="/recipes" linkText={t("favorites.findRecipes")} />
      ) : (
        <RecipeGrid matches={matches} onRemoveFavorite={handleRemove} />
      )}
    </div>
  );
}

export default function FavoritesPage() {
  return (
    <ProtectedPage>
      <FavoritesContent />
    </ProtectedPage>
  );
}
