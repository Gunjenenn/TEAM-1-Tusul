"use client";
import { useEffect, useState } from "react";
import { pantryApi, shoppingApi } from "../_lib/api";
import { ingredientName, storageKey } from "../_lib/localize";
import { getPantryAlerts, isOutOfStock } from "../_lib/pantryAlerts";
import { PageMessage, PantryFormValues, PantryItem } from "../_lib/types";
import { useLanguage } from "../_components/languageContext";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import EmptyState from "../_components/emptyState";
import IngredientCard from "../_components/ingredientCard";
import SearchBar from "../_components/searchBar";

function FridgeContent() {
  const { language, t } = useLanguage();
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [storageFilter, setStorageFilter] = useState("all");
  const [message, setMessage] = useState<PageMessage | null>(null);

  useEffect(() => {
    pantryApi
      .getAll()
      .then((items) => setPantryItems(items))
      .catch((err) => setMessage({ type: "error", text: err.message }))
      .finally(() => setIsLoading(false));
  }, []);

  const handleUpdate = async (item: PantryItem, values: PantryFormValues) => {
    try {
      const updated = await pantryApi.update(item._id, values.quantity, values.unit, values.expiryDate);
      setPantryItems(pantryItems.map((pantryItem) => (pantryItem._id === updated._id ? updated : pantryItem)));
      setMessage({ type: "success", text: t("fridge.updated", { name: ingredientName(item.ingredient, language) }) });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  const handleDelete = async (item: PantryItem) => {
    try {
      await pantryApi.remove(item._id);
      setPantryItems(pantryItems.filter((pantryItem) => pantryItem._id !== item._id));
      setMessage({ type: "success", text: t("fridge.deleted", { name: ingredientName(item.ingredient, language) }) });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  const addOutOfStockToShoppingList = async () => {
    const outOfStockItems = pantryItems.filter((item) => isOutOfStock(item));
    try {
      for (const item of outOfStockItems) {
        await shoppingApi.add(item.ingredient._id, 1, item.unit);
      }
      setMessage({ type: "success", text: t("fridge.addedToList", { count: outOfStockItems.length }) });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  if (isLoading) return <LoadingState />;

  const alerts = getPantryAlerts(pantryItems, t, language);
  const outOfStockCount = pantryItems.filter((item) => isOutOfStock(item)).length;

  const countByStorage = pantryItems.reduce<Record<string, number>>((counts, item) => {
    const area = item.ingredient.storageArea || "other";
    counts[area] = (counts[area] || 0) + 1;
    return counts;
  }, {});

  const visibleItems = pantryItems
    .filter((item) => ingredientName(item.ingredient, language).toLowerCase().includes(searchText.toLowerCase()))
    .filter((item) => storageFilter === "all" || (item.ingredient.storageArea || "other") === storageFilter)
    .sort((a, b) => ingredientName(a.ingredient, language).localeCompare(ingredientName(b.ingredient, language)));

  return (
    <div>
      <h1>{t("fridge.title")}</h1>

      {message && <Notification type={message.type} message={message.text} onClose={() => setMessage(null)} />}
      {alerts.map((alert) => (
        <Notification key={alert.pantryId} type={alert.type} message={alert.message} />
      ))}

      {pantryItems.length === 0 ? (
        <EmptyState title={t("fridge.empty")} linkHref="/ingredients" linkText={t("fridge.addIngredients")} />
      ) : (
        <>
          <div className="filter-bar">
            <SearchBar value={searchText} onChange={setSearchText} placeholder={t("fridge.search")} />
            <select className="input" value={storageFilter} onChange={(event) => setStorageFilter(event.target.value)}>
              <option value="all">{t("common.all")} ({pantryItems.length})</option>
              {Object.keys(countByStorage).map((area) => (
                <option key={area} value={area}>
                  {t(storageKey(area))} ({countByStorage[area]})
                </option>
              ))}
            </select>
            <button className="btn btn-green" disabled={outOfStockCount === 0} onClick={addOutOfStockToShoppingList}>
              {t("fridge.addOutOfStock", { count: outOfStockCount })}
            </button>
          </div>

          <div className="grid">
            {visibleItems.map((item) => (
              <IngredientCard key={item._id} item={item} onUpdate={handleUpdate} onDelete={handleDelete} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function FridgePage() {
  return (
    <ProtectedPage>
      <FridgeContent />
    </ProtectedPage>
  );
}
