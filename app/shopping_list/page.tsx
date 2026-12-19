"use client";
import { useEffect, useState } from "react";
import { ingredientApi, shoppingApi } from "../_lib/api";
import { UNITS } from "../_lib/constants";
import { ingredientName, unitLabel } from "../_lib/localize";
import { Ingredient, PageMessage, ShoppingListItem as ShoppingItem } from "../_lib/types";
import { useLanguage } from "../_components/languageContext";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import EmptyState from "../_components/emptyState";
import IngredientSearch from "../_components/ingredientSearch";
import ShoppingListItem from "../_components/shoppingListItem";
import { AccentTitle } from "../_components/accentTitle";

function ShoppingListContent() {
  const { language, t } = useLanguage();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null);
  const [addedCount, setAddedCount] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState("ширхэг");
  const [message, setMessage] = useState<PageMessage | null>(null);

  useEffect(() => {
    Promise.all([shoppingApi.getAll(), ingredientApi.getAll()])
      .then(([shoppingItems, allIngredients]) => {
        setItems(shoppingItems);
        setIngredients(allIngredients);
      })
      .catch((err) => setMessage({ type: "error", text: err.message }))
      .finally(() => setIsLoading(false));
  }, []);

  const saveItemToState = (savedItem: ShoppingItem) => {
    setItems([savedItem, ...items.filter((item) => item._id !== savedItem._id)]);
  };

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedIngredient) {
      setMessage({ type: "error", text: t("shopping.selectFromList") });
      return;
    }
    try {
      saveItemToState(await shoppingApi.add(selectedIngredient._id, quantity, unit));
      setSelectedIngredient(null);
      setAddedCount(addedCount + 1);
      setQuantity(1);
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  const handlePurchase = async (item: ShoppingItem) => {
    try {
      const updated = await shoppingApi.markPurchased(item._id);
      setItems(items.map((oldItem) => (oldItem._id === updated._id ? updated : oldItem)));
      setMessage({ type: "success", text: t("shopping.movedToFridge", { name: ingredientName(item.ingredient, language) }) });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  const handleDelete = async (item: ShoppingItem) => {
    try {
      await shoppingApi.remove(item._id);
      setItems(items.filter((oldItem) => oldItem._id !== item._id));
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  const clearPurchased = async () => {
    const purchasedItems = items.filter((item) => item.isPurchased);
    try {
      await Promise.all(purchasedItems.map((item) => shoppingApi.remove(item._id)));
      setItems(items.filter((item) => !item.isPurchased));
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  if (isLoading) return <LoadingState />;

  const pendingItems = items.filter((item) => !item.isPurchased);
  const purchasedItems = items.filter((item) => item.isPurchased);

  return (
    <div>
      <AccentTitle text={t("shopping.title")} className="page-title" />
      <p className="page-intro">{t("shopping.hint")}</p>
      {message && <Notification type={message.type} message={message.text} onClose={() => setMessage(null)} />}

      <form className="card filter-bar" onSubmit={handleAdd}>
        <IngredientSearch
          key={addedCount}
          ingredients={ingredients}
          selected={selectedIngredient}
          onSelect={setSelectedIngredient}
        />
        <div className="form-actions" style={{ marginTop: 0 }}>
          <input type="number" className="input" style={{ width: 90 }} min={0} step="any" value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))} />
          <select className="input" style={{ width: 140 }} value={unit} onChange={(event) => setUnit(event.target.value)}>
            {UNITS.map((unitOption) => <option key={unitOption} value={unitOption}>{unitLabel(unitOption, language)}</option>)}
          </select>
        </div>
        <button type="submit" className="btn">{t("common.add")}</button>
      </form>

      <h2>{t("shopping.toBuy", { count: pendingItems.length })}</h2>
      {pendingItems.length === 0 ? (
        <EmptyState title={t("shopping.empty")} />
      ) : (
        <ul className="list">
          {pendingItems.map((item) => (
            <ShoppingListItem key={item._id} item={item} onPurchase={handlePurchase} onDelete={handleDelete} />
          ))}
        </ul>
      )}

      {purchasedItems.length > 0 && (
        <>
          <div className="card-row">
            <h2>{t("shopping.bought", { count: purchasedItems.length })}</h2>
            <button className="btn btn-outline btn-small" onClick={clearPurchased}>{t("shopping.clearBought")}</button>
          </div>
          <ul className="list">
            {purchasedItems.map((item) => (
              <ShoppingListItem key={item._id} item={item} onPurchase={handlePurchase} onDelete={handleDelete} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default function ShoppingListPage() {
  return (
    <ProtectedPage>
      <ShoppingListContent />
    </ProtectedPage>
  );
}
