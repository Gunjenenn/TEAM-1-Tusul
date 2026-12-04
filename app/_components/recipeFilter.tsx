"use client";
import { RecipeCategory } from "../_lib/types";
import { useLanguage } from "./languageContext";
import SearchBar from "./searchBar";

export interface RecipeFilterValues {
  searchText: string;
  category: RecipeCategory | "all";
  onlyCookable: boolean;
}

interface RecipeFilterProps {
  filters: RecipeFilterValues;
  onChange: (filters: RecipeFilterValues) => void;
}

export default function RecipeFilter({ filters, onChange }: RecipeFilterProps) {
  const { t } = useLanguage();

  return (
    <div className="filter-bar">
      <SearchBar
        value={filters.searchText}
        placeholder={t("recipes.search")}
        onChange={(searchText) => onChange({ ...filters, searchText })}
      />

      <select
        className="input"
        value={filters.category}
        onChange={(event) => onChange({ ...filters, category: event.target.value as RecipeFilterValues["category"] })}
      >
        <option value="all">{t("recipes.allCategories")}</option>
        <option value="meal">{t("category.meal")}</option>
        <option value="dairy">{t("category.dairy")}</option>
      </select>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={filters.onlyCookable}
          onChange={(event) => onChange({ ...filters, onlyCookable: event.target.checked })}
        />
        {t("recipes.onlyCookable")}
      </label>
    </div>
  );
}
