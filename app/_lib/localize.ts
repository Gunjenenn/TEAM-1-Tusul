import { STORAGE_AREAS } from "./constants";
import { Language, TranslationKey } from "./translations";
import { Ingredient, Recipe } from "./types";

export function ingredientName(ingredient: Ingredient, language: Language): string {
  return language === "mn" ? ingredient.name : ingredient.nameEn;
}

export function storageKey(storageArea?: string): TranslationKey {
  return storageArea && STORAGE_AREAS.includes(storageArea) ? (`storage.${storageArea}` as TranslationKey) : "common.other";
}

export function recipeName(recipe: Recipe | Pick<Recipe, "name" | "nameEn">, language: Language): string {
  if (language === "en") return recipe.nameEn;
  const mongolianPart = recipe.name.match(/\((.+)\)/);
  return mongolianPart ? mongolianPart[1] : recipe.name;
}

export function recipeDescription(recipe: Recipe, language: Language): string {
  return language === "en" ? recipe.description : recipe.descriptionMn || "";
}

export function recipeInstructions(recipe: Recipe, language: Language): string[] {
  return language === "en" ? recipe.instructions : recipe.instructionsMn || [];
}

const UNIT_LABELS_EN: Record<string, string> = {
  "ширхэг": "pcs",
  "г": "g",
  "кг": "kg",
  "мл": "ml",
  "л": "L",
  "аяга": "cup",
  "хоолны халбага": "tbsp",
  "цайны халбага": "tsp",
  "хумс": "clove",
};

export function unitLabel(unit: string, language: Language): string {
  return language === "en" ? UNIT_LABELS_EN[unit] || unit : unit;
}

export function formatAmount(quantity: number, unit: string, language: Language): string {
  return `${quantity} ${unitLabel(unit, language)}`;
}

const SHELF_LIFE_WORDS_MN: Record<string, string> = {
  "use immediately": "шууд хэрэглэх",
  indefinite: "хязгааргүй",
  days: "хоног",
  day: "хоног",
  weeks: "долоо хоног",
  week: "долоо хоног",
  months: "сар",
  month: "сар",
  years: "жил",
  year: "жил",
};

export function shelfLifeText(text: string | undefined, language: Language): string {
  if (!text) return "—";
  if (language === "en") return text;
  return Object.keys(SHELF_LIFE_WORDS_MN)
    .sort((a, b) => b.length - a.length)
    .reduce((result, englishWord) => result.replace(new RegExp(englishWord, "i"), SHELF_LIFE_WORDS_MN[englishWord]), text);
}
