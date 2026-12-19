export interface User {
  _id: string;
  username: string;
  email: string;
  createdAt?: string;
}

export interface Ingredient {
  _id: string;
  name: string;
  nameEn: string;
  expireDate?: string;
  storageArea?: string;
}

export interface PantryItem {
  _id: string;
  ingredient: Ingredient;
  quantity: number;
  unit: string;
  expiryDate?: string | null;
}

export interface RecipeIngredient {
  _id: string;
  ingredient: Ingredient;
  alternatives: Ingredient[];
  quantity: number | null;
  unit: string;
}

export type RecipeCategory = "meal" | "dairy";

export interface Recipe {
  _id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionMn: string;
  ingredients: RecipeIngredient[];
  instructions: string[];
  instructionsMn: string[];
  category: RecipeCategory;
  image?: string;
}

export interface ShoppingListItem {
  _id: string;
  ingredient: Ingredient;
  quantity: number;
  unit: string;
  isPurchased: boolean;
}

export interface Favorite {
  _id: string;
  recipe: Recipe;
}

export type MealType = "breakfast" | "lunch" | "dinner";

export interface MealPlan {
  _id: string;
  recipe: Pick<Recipe, "_id" | "name" | "nameEn" | "category">;
  date: string;
  mealType: MealType;
}

export interface PageMessage {
  type: "error" | "success";
  text: string;
}

export interface AvailableIngredient {
  ingredientId: string;
  quantity: number | null;
  unit: string;
}

export type IngredientStatus = "available" | "notEnough" | "missing";

export interface CheckedIngredient {
  recipeIngredient: RecipeIngredient;
  status: IngredientStatus;
  usedIngredient: Ingredient | null;
  haveQuantity: number | null;
  haveUnit: string;
}

export interface RecipeMatch {
  recipe: Recipe;
  checkedIngredients: CheckedIngredient[];
  availableCount: number;
  totalCount: number;
  matchPercentage: number;
  missingIngredients: CheckedIngredient[];
}

export interface PantryFormValues {
  quantity: number;
  unit: string;
  expiryDate: string;
}
