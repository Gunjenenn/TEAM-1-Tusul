"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation } from "motion/react";
import { pantryApi, shoppingApi } from "../_lib/api";
import { ingredientName, storageKey } from "../_lib/localize";
import { getPantryAlerts, isOutOfStock } from "../_lib/pantryAlerts";
import { PageMessage, PantryFormValues, PantryItem } from "../_lib/types";
import { useLanguage } from "../_components/languageContext";
import ProtectedPage from "../_components/protectedPage";
import LoadingState from "../_components/loadingState";
import Notification from "../_components/notification";
import EmptyState from "../_components/emptyState";
import SearchBar from "../_components/searchBar";
import DigitalClock from "../_components/fridge/digitalClock";
import Receipt from "../_components/fridge/receipt";
import ShelfItem from "../_components/fridge/shelfItem";
import ItemSheet from "../_components/fridge/itemSheet";
import Fridge3D from "../_components/fridge/fridge3d";

const AREA_ORDER = ["Fridge", "Pantry", "other"];
const AREA_ICON: Record<string, string> = { Fridge: "🧊", Pantry: "🥫", Freezer: "❄️" };

function FridgeContent() {
  const { language, t } = useLanguage();
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [storageFilter, setStorageFilter] = useState("all");
  const [message, setMessage] = useState<PageMessage | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [doorOpen, setDoorOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeSheet = useCallback(() => setSelectedId(null), []);

  useEffect(() => {
    if (isLoading) return;
    const id = window.setTimeout(() => setDoorOpen(true), 650);
    return () => window.clearTimeout(id);
  }, [isLoading]);

  useEffect(() => {
    if (!message) return;
    const id = window.setTimeout(() => setMessage(null), 3500);
    return () => window.clearTimeout(id);
  }, [message]);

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

  const selectedItem = pantryItems.find((item) => item._id === selectedId) || null;
  const urgentLines = alerts.filter((alert) => alert.type === "error").map((alert) => ({ id: alert.pantryId, text: alert.message, type: alert.type }));
  const warningLines = alerts.filter((alert) => alert.type === "warning").map((alert) => ({ id: alert.pantryId, text: alert.message, type: alert.type }));
  const freezerItems = visibleItems.filter((item) => item.ingredient.storageArea === "Freezer");
  const sections = AREA_ORDER.map((area) => ({
    area,
    items: visibleItems.filter((item) => {
      const itemArea = item.ingredient.storageArea || "other";
      return itemArea !== "Freezer" && (AREA_ORDER.includes(itemArea) ? itemArea : "other") === area;
    }),
  })).filter((section) => section.items.length > 0);
  const applyFilter = (area: string) => {
    setStorageFilter(area);
    if (area === "Freezer") setDrawerOpen(true);
    else setDoorOpen(true);
  };
  let itemIndex = 0;

  return (
    <LazyMotion features={domAnimation}>
      <div className="fridge-page">
        <h1 className="sr-only">{t("fridge.title")}</h1>

        {pantryItems.length === 0 ? (
          <EmptyState title={t("fridge.empty")} linkHref="/ingredients" linkText={t("fridge.addIngredients")} />
        ) : (
          <>
            <div className="fridge-toolbar">
              <SearchBar
                value={searchText}
                onChange={(value) => {
                  setSearchText(value);
                  if (value) setDoorOpen(true);
                }}
                placeholder={t("fridge.search")}
              />
              <div className="segmented" role="tablist">
                <button className={storageFilter === "all" ? "seg active" : "seg"} onClick={() => applyFilter("all")}>
                  ✦ {t("common.all")} <b>{pantryItems.length}</b>
                </button>
                {Object.keys(countByStorage).map((area) => (
                  <button key={area} className={storageFilter === area ? "seg active" : "seg"} onClick={() => applyFilter(area)}>
                    {AREA_ICON[area] ?? "📦"} {t(storageKey(area))} <b>{countByStorage[area]}</b>
                  </button>
                ))}
              </div>
            </div>

            <Fridge3D
              open={doorOpen}
              drawerOpen={drawerOpen}
              onToggle={() => setDoorOpen((value) => !value)}
              onToggleDrawer={() => setDrawerOpen((value) => !value)}
              itemCount={pantryItems.length}
              alertCount={alerts.length}
              freezerCount={countByStorage.Freezer || 0}
              freezer={
                freezerItems.length > 0 ? (
                  <div className="shelf-grid drawer">
                    {freezerItems.map((item, i) => (
                      <ShelfItem key={item._id} item={item} index={i} language={language} onSelect={setSelectedId} />
                    ))}
                  </div>
                ) : (
                  <p className="muted small fx-empty">{t("fridge.drawerEmpty")}</p>
                )
              }
            >
            <div className="fridge-interior">
              <div className="fridge-light" aria-hidden />
              <div className="fridge-top">
                <DigitalClock />
                <div className="receipts">
                  {urgentLines.length > 0 && <Receipt title={t("fridge.receiptUrgent")} lines={urgentLines} tilt={-3} />}
                  {warningLines.length > 0 && <Receipt title={t("fridge.receiptWarning")} lines={warningLines} tilt={2.5} />}
                  {alerts.length === 0 && <Receipt title={t("fridge.allGood")} lines={[]} tilt={-2} />}
                </div>
                <button className="special-sticker" disabled={outOfStockCount === 0} onClick={addOutOfStockToShoppingList}>
                  {t("fridge.addOutOfStock", { count: outOfStockCount })}
                </button>
              </div>

              {sections.map((section) => (
                <section key={section.area} className={`shelf-section shelf-${section.area}`}>
                  <span className="shelf-label">{t(storageKey(section.area))}</span>
                  <div className="shelf-grid">
                    {section.items.map((item) => (
                      <ShelfItem key={item._id} item={item} index={itemIndex++} language={language} onSelect={setSelectedId} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
            </Fridge3D>
          </>
        )}

        {message && (
          <div className="toast-stack">
            <Notification type={message.type} message={message.text} onClose={() => setMessage(null)} />
          </div>
        )}

        <AnimatePresence>
          {selectedItem && (
            <ItemSheet
              key={selectedItem._id}
              item={selectedItem}
              onClose={closeSheet}
              onUpdate={(item, values) => {
                closeSheet();
                handleUpdate(item, values);
              }}
              onDelete={(item) => {
                closeSheet();
                handleDelete(item);
              }}
            />
          )}
        </AnimatePresence>

      </div>
    </LazyMotion>
  );
}

export default function FridgePage() {
  return (
    <ProtectedPage>
      <FridgeContent />
    </ProtectedPage>
  );
}
