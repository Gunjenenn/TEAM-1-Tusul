import {
  AvailableIngredient,
  CheckedIngredient,
  Ingredient,
  PantryItem,
  Recipe,
  RecipeIngredient,
  RecipeMatch,
} from "./types";

const UNIT_CONVERSION: Record<string, { baseUnit: string; factor: number }> = {
  "кг": { baseUnit: "г", factor: 1000 },
  "л": { baseUnit: "мл", factor: 1000 },
};

function toBaseUnit(quantity: number, unit: string): { quantity: number; unit: string } {
  const conversion = UNIT_CONVERSION[unit];
  if (!conversion) return { quantity, unit };
  return { quantity: quantity * conversion.factor, unit: conversion.baseUnit };
}

export function pantryToAvailable(pantryItems: PantryItem[]): AvailableIngredient[] {
  return pantryItems
    .filter((item) => item.quantity > 0)
    .map((item) => ({
      ingredientId: item.ingredient._id,
      quantity: item.quantity,
      unit: item.unit,
    }));
}

function hasEnoughQuantity(required: RecipeIngredient, have: AvailableIngredient): boolean {
  if (required.quantity === null || have.quantity === null) return true;

  const need = toBaseUnit(required.quantity, required.unit);
  const owned = toBaseUnit(have.quantity, have.unit);
  if (need.unit !== owned.unit) return true;

  return owned.quantity >= need.quantity;
}

function checkIngredient(
  recipeIngredient: RecipeIngredient,
  available: AvailableIngredient[],
): CheckedIngredient {
  const possibleIngredients: Ingredient[] = [recipeIngredient.ingredient, ...recipeIngredient.alternatives];

  const usedIngredient = possibleIngredients.find((ingredient) =>
    available.map((item) => item.ingredientId).includes(ingredient._id),
  );

  if (!usedIngredient) {
    return { recipeIngredient, status: "missing", usedIngredient: null, haveQuantity: null, haveUnit: "" };
  }

  const have = available.find((item) => item.ingredientId === usedIngredient._id)!;
  return {
    recipeIngredient,
    status: hasEnoughQuantity(recipeIngredient, have) ? "available" : "notEnough",
    usedIngredient,
    haveQuantity: have.quantity,
    haveUnit: have.unit,
  };
}

export function matchRecipe(recipe: Recipe, available: AvailableIngredient[]): RecipeMatch {
  const checkedIngredients = recipe.ingredients.map((recipeIngredient) =>
    checkIngredient(recipeIngredient, available),
  );

  const availableCount = checkedIngredients.reduce(
    (count, checked) => (checked.status === "available" ? count + 1 : count),
    0,
  );

  const totalCount = checkedIngredients.length;
  const matchPercentage = totalCount === 0 ? 0 : Math.round((availableCount / totalCount) * 100);

  const missingIngredients = checkedIngredients.filter((checked) => checked.status !== "available");

  return { recipe, checkedIngredients, availableCount, totalCount, matchPercentage, missingIngredients };
}

export function recommendRecipes(recipes: Recipe[], available: AvailableIngredient[]): RecipeMatch[] {
  return recipes
    .map((recipe) => matchRecipe(recipe, available))
    .sort((a, b) => {
      if (b.matchPercentage !== a.matchPercentage) return b.matchPercentage - a.matchPercentage;
      if (a.missingIngredients.length !== b.missingIngredients.length) {
        return a.missingIngredients.length - b.missingIngredients.length;
      }
      return a.recipe.name.localeCompare(b.recipe.name);
    });
}

export function getAmountToBuy(checked: CheckedIngredient): { quantity: number; unit: string } {
  const required = checked.recipeIngredient;
  const unit = required.unit || "ширхэг";

  if (required.quantity === null) return { quantity: 1, unit };
  if (checked.status === "missing" || checked.haveQuantity === null) {
    return { quantity: required.quantity, unit };
  }

  const need = toBaseUnit(required.quantity, required.unit);
  const owned = toBaseUnit(checked.haveQuantity, checked.haveUnit);
  const factor = UNIT_CONVERSION[required.unit]?.factor ?? 1;
  return { quantity: (need.quantity - owned.quantity) / factor, unit };
}
