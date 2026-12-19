"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import FoodIcon from "./foodIcon";
import { ingredientName } from "../_lib/localize";
import { Ingredient } from "../_lib/types";
import { useLanguage } from "./languageContext";
import SearchBar from "./searchBar";

interface IngredientSelectorProps {
  ingredients: Ingredient[];
  selectedIds: string[];
  onToggle: (ingredientIds: string[]) => void;
  onSelectFromFridge: () => void;
  onClear: () => void;
}

interface Chip {
  label: string;
  ids: string[];
  ingredient: Ingredient;
}

export default function IngredientSelector({
  ingredients,
  selectedIds,
  onToggle,
  onSelectFromFridge,
  onClear,
}: IngredientSelectorProps) {
  const { language, t } = useLanguage();
  const [searchText, setSearchText] = useState("");

  const chips = useMemo(() => {
    const result: Chip[] = [];
    const byLabel = new Map<string, Chip>();
    ingredients.forEach((ingredient) => {
      const label = ingredientName(ingredient, language);
      const existingChip = byLabel.get(label);
      if (existingChip) {
        existingChip.ids.push(ingredient._id);
      } else {
        const chip = { label, ids: [ingredient._id], ingredient };
        byLabel.set(label, chip);
        result.push(chip);
      }
    });
    return result.sort((a, b) => a.label.localeCompare(b.label));
  }, [ingredients, language]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const isSelected = (chip: Chip) => chip.ids.some((id) => selectedSet.has(id));
  const selectedChips = chips.filter(isSelected);
  const visibleChips = chips.filter((chip) => chip.label.toLowerCase().includes(searchText.toLowerCase()));

  return (
    <div className="selector">
      <div className="panel">
        <div className="card-row">
          <h3>{t("recipes.available")}</h3>
          <span className="muted small">{t("recipes.myIngredients", { count: selectedChips.length })}</span>
        </div>
        <div className="available-row">
          {selectedChips.length === 0 && <p className="muted small">{t("recipes.noneSelected")}</p>}
          <AnimatePresence initial={false}>
            {selectedChips.map((chip) => (
              <m.button
                key={chip.ids[0]}
                className="food-tile"
                onClick={() => onToggle(chip.ids)}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.18 }}
              >
                <span className="food-tile-box" aria-hidden><FoodIcon ingredient={chip.ingredient} /></span>
                <span className="tile-badge badge-remove" aria-hidden>×</span>
                <span className="food-label">{chip.label}</span>
              </m.button>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="panel">
        <div className="card-row">
          <SearchBar value={searchText} onChange={setSearchText} placeholder={t("recipes.searchIngredient")} />
          <div className="form-actions">
            <button className="btn btn-outline btn-small" onClick={onSelectFromFridge}>{t("recipes.fromFridge")}</button>
            <button className="btn btn-outline btn-small" onClick={onClear}>{t("recipes.clear")}</button>
          </div>
        </div>

        <div className="food-grid">
          {visibleChips.map((chip) => {
            const selected = isSelected(chip);
            return (
              <button
                key={chip.ids[0]}
                className={selected ? "food-tile selected" : "food-tile"}
                onClick={() => onToggle(chip.ids)}
                aria-pressed={selected}
              >
                <span className="food-tile-box" aria-hidden><FoodIcon ingredient={chip.ingredient} /></span>
                <span className={selected ? "tile-badge badge-check" : "tile-badge badge-add"} aria-hidden>{selected ? "✓" : "+"}</span>
                <span className="food-label">{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
