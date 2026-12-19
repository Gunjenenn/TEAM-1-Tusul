"use client";
import { useEffect, useState } from "react";
import { ingredientApi, pantryApi } from "../_lib/api";
import { STORAGE_AREAS } from "../_lib/constants";
import { formatAmount, ingredientName, shelfLifeText, storageKey } from "../_lib/localize";
import { Ingredient, PageMessage, PantryFormValues, PantryItem } from "../_lib/types";
import { useLanguage } from "../_components/languageContext";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import SearchBar from "../_components/searchBar";
import IngredientForm from "../_components/ingredientForm";
import { FoodThumb } from "../_components/foodIcon";
import { AccentTitle } from "../_components/accentTitle";

const PAGE_SIZE = 30;
const EMPTY_NEW_INGREDIENT = { name: "", nameEn: "", storageArea: "Fridge", expireDate: "" };

function IngredientsContent() {
  const { language, t } = useLanguage();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [storageFilter, setStorageFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [newIngredient, setNewIngredient] = useState(EMPTY_NEW_INGREDIENT);
  const [message, setMessage] = useState<PageMessage | null>(null);

  useEffect(() => {
    Promise.all([ingredientApi.getAll(), pantryApi.getAll()])
      .then(([allIngredients, pantry]) => {
        setIngredients(allIngredients);
        setPantryItems(pantry);
      })
      .catch((err) => setMessage({ type: "error", text: err.message }))
      .finally(() => setIsLoading(false));
  }, []);

  const handleAddToFridge = async (ingredient: Ingredient, values: PantryFormValues) => {
    try {
      const saved = await pantryApi.add(ingredient._id, values.quantity, values.unit, values.expiryDate);
      setPantryItems([...pantryItems.filter((item) => item._id !== saved._id), saved]);
      setAddingId(null);
      const name = ingredientName(ingredient, language);
      const amount = formatAmount(saved.quantity, saved.unit, language);
      setMessage({ type: "success", text: t("ingredients.added", { name, amount }) });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  const handleCreateIngredient = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const created = await ingredientApi.create(newIngredient);
      setIngredients([...ingredients, created]);
      setNewIngredient(EMPTY_NEW_INGREDIENT);
      setSearchText(ingredientName(created, language));
      setMessage({ type: "success", text: t("ingredients.created", { name: ingredientName(created, language) }) });
    } catch (err) {
      setMessage({ type: "error", text: (err as Error).message });
    }
  };

  if (isLoading) return <LoadingState />;

  const pantryIngredientIds = pantryItems.map((item) => item.ingredient._id);

  const filteredIngredients = ingredients
    .filter((ingredient) => {
      const text = searchText.toLowerCase();
      return ingredient.name.toLowerCase().includes(text) || ingredient.nameEn.toLowerCase().includes(text);
    })
    .filter((ingredient) => storageFilter === "all" || ingredient.storageArea === storageFilter)
    .sort((a, b) => ingredientName(a, language).localeCompare(ingredientName(b, language)));

  return (
    <div>
      <AccentTitle text={t("ingredients.title")} className="page-title" />
      {message && <Notification type={message.type} message={message.text} onClose={() => setMessage(null)} />}

      <div className="filter-bar">
        <SearchBar
          value={searchText}
          onChange={(value) => { setSearchText(value); setVisibleCount(PAGE_SIZE); }}
          placeholder={t("ingredients.search")}
        />
        <select className="input" value={storageFilter} onChange={(event) => setStorageFilter(event.target.value)}>
          <option value="all">{t("storage.all")}</option>
          {STORAGE_AREAS.map((area) => (
            <option key={area} value={area}>{t(storageKey(area))}</option>
          ))}
        </select>
        <span className="muted small">{t("ingredients.results", { count: filteredIngredients.length })}</span>
      </div>

      <ul className="list">
        {filteredIngredients.slice(0, visibleCount).map((ingredient) => (
          <li key={ingredient._id} className="list-row">
            <div className="thumb-row">
              <FoodThumb ingredient={ingredient} />
              <div>
              <strong>{ingredientName(ingredient, language)}</strong>{" "}
              <span className="muted small">
                {t(storageKey(ingredient.storageArea))} ·{" "}
                {shelfLifeText(ingredient.expireDate, language)}
              </span>{" "}
              {pantryIngredientIds.includes(ingredient._id) && (
                <span className="badge badge-green">{t("ingredients.inFridge")}</span>
              )}
              </div>
            </div>

            {addingId === ingredient._id ? (
              <IngredientForm
                submitLabel={t("ingredients.addToFridge")}
                onSubmit={(values) => handleAddToFridge(ingredient, values)}
                onCancel={() => setAddingId(null)}
              />
            ) : (
              <button className="btn btn-small" onClick={() => setAddingId(ingredient._id)}>+ {t("common.add")}</button>
            )}
          </li>
        ))}
      </ul>

      {visibleCount < filteredIngredients.length && (
        <p className="form-actions">
          <button className="btn btn-outline" onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)}>
            {t("ingredients.showMore")}
          </button>
        </p>
      )}

      <h2>{t("ingredients.newTitle")}</h2>
      <form className="card ingredient-form" onSubmit={handleCreateIngredient}>
        <label>
          {t("ingredients.nameMn")}
          <input className="input" required value={newIngredient.name}
            onChange={(event) => setNewIngredient({ ...newIngredient, name: event.target.value })} />
        </label>
        <label>
          {t("ingredients.nameEn")}
          <input className="input" required value={newIngredient.nameEn}
            onChange={(event) => setNewIngredient({ ...newIngredient, nameEn: event.target.value })} />
        </label>
        <label>
          {t("ingredients.storage")}
          <select className="input" value={newIngredient.storageArea}
            onChange={(event) => setNewIngredient({ ...newIngredient, storageArea: event.target.value })}>
            {STORAGE_AREAS.map((area) => (
              <option key={area} value={area}>{t(storageKey(area))}</option>
            ))}
          </select>
        </label>
        <label>
          {t("ingredients.shelfLife")}
          <input className="input" value={newIngredient.expireDate}
            onChange={(event) => setNewIngredient({ ...newIngredient, expireDate: event.target.value })} />
        </label>
        <div className="form-actions">
          <button type="submit" className="btn">{t("ingredients.create")}</button>
        </div>
      </form>
    </div>
  );
}

export default function IngredientsPage() {
  return (
    <ProtectedPage>
      <IngredientsContent />
    </ProtectedPage>
  );
}
