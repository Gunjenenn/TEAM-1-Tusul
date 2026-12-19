"use client";
import { useState } from "react";
import { ingredientName } from "../_lib/localize";
import { Ingredient } from "../_lib/types";
import { useLanguage } from "./languageContext";
import { FoodThumb } from "./foodIcon";

interface IngredientSearchProps {
  ingredients: Ingredient[];
  selected: Ingredient | null;
  onSelect: (ingredient: Ingredient | null) => void;
}

const MAX_RESULTS = 8;

export default function IngredientSearch({ ingredients, selected, onSelect }: IngredientSearchProps) {
  const { language, t } = useLanguage();
  const [text, setText] = useState("");

  const search = text.trim().toLowerCase();
  const results = search === ""
    ? []
    : ingredients
        .filter((ingredient) => ingredient.name.toLowerCase().includes(search) || ingredient.nameEn.toLowerCase().includes(search))
        .sort((a, b) => {
          const aStarts = ingredientName(a, language).toLowerCase().startsWith(search) ? 0 : 1;
          const bStarts = ingredientName(b, language).toLowerCase().startsWith(search) ? 0 : 1;
          return aStarts - bStarts || ingredientName(a, language).localeCompare(ingredientName(b, language));
        })
        .filter((ingredient, index, list) =>
          list.findIndex((other) => ingredientName(other, language) === ingredientName(ingredient, language)) === index)
        .slice(0, MAX_RESULTS);

  const handleType = (value: string) => {
    setText(value);
    onSelect(null);
  };

  const handlePick = (ingredient: Ingredient) => {
    setText(ingredientName(ingredient, language));
    onSelect(ingredient);
  };

  return (
    <div className="ingredient-search">
      <input
        className="input"
        placeholder={t("shopping.typeIngredient")}
        value={selected ? ingredientName(selected, language) : text}
        onChange={(event) => handleType(event.target.value)}
      />
      {!selected && search !== "" && (
        <ul className="search-results">
          {results.length === 0 && <li className="muted">{t("shopping.noMatch")}</li>}
          {results.map((ingredient) => (
            <li key={ingredient._id}>
              <button type="button" className="thumb-row" onClick={() => handlePick(ingredient)}>
                <FoodThumb ingredient={ingredient} size="sm" />
                {ingredientName(ingredient, language)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
