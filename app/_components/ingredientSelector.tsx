"use client";
import { useState } from "react";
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

  const chips = ingredients.reduce<Chip[]>((result, ingredient) => {
    const label = ingredientName(ingredient, language);
    const existingChip = result.find((chip) => chip.label === label);
    if (existingChip) {
      existingChip.ids.push(ingredient._id);
    } else {
      result.push({ label, ids: [ingredient._id] });
    }
    return result;
  }, []);

  const visibleChips = chips
    .filter((chip) => chip.label.toLowerCase().includes(searchText.toLowerCase()))
    .sort((a, b) => a.label.localeCompare(b.label));

  const selectedChipCount = chips.filter((chip) => chip.ids.some((id) => selectedIds.includes(id))).length;

  return (
    <div className="card selector">
      <div className="card-row">
        <h3>{t("recipes.myIngredients", { count: selectedChipCount })}</h3>
        <div className="form-actions">
          <button className="btn btn-outline btn-small" onClick={onSelectFromFridge}>{t("recipes.fromFridge")}</button>
          <button className="btn btn-outline btn-small" onClick={onClear}>{t("recipes.clear")}</button>
        </div>
      </div>

      <SearchBar value={searchText} onChange={setSearchText} placeholder={t("recipes.searchIngredient")} />

      <div className="chips">
        {visibleChips.map((chip) => {
          const isSelected = chip.ids.some((id) => selectedIds.includes(id));
          return (
            <button
              key={chip.ids[0]}
              className={isSelected ? "chip chip-selected" : "chip"}
              onClick={() => onToggle(chip.ids)}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
