import { Ingredient, Recipe } from "./types";

// Recipe photo: recipe.image if set, else public/recipes/<slug>.webp
//   slug = name before "(", lowercase, non-letters → "-"  ("Banshtai Tsai (Банштай цай)" → "banshtai-tsai")
// Ingredient cut-outs: public/foods/<slug>.webp, listed here to avoid 404 probing.
//   slug = nameEn without "(...)" and apostrophes  ("Mare's Milk" → "mares-milk", "Aarts (Drained Curd)" → "aarts")
const FOOD_CUTOUTS = new Set<string>([
  "aarts",
  "airag",
  "bansh",
  "beef",
  "black-pepper",
  "brick-tea",
  "butter",
  "cabbage",
  "camel-milk",
  "carrots",
  "eggs",
  "flour",
  "garlic",
  "goat-meat",
  "green-pepper",
  "heavy-cream",
  "ice-cream",
  "mares-milk",
  "marmot",
  "meat-broth",
  "milk",
  "minced-beef",
  "minced-mutton",
  "mutton",
  "onion",
  "potatoes",
  "red-pepper",
  "rice",
  "salt",
  "sheep-back-with-tail",
  "sheep-heart",
  "sheep-kidney",
  "sheep-liver",
  "sheep-lungs",
  "sheep-spleen",
  "sheep-tail-fat",
  "sour-milk",
  "spring-onions",
  "sugar",
  "tomato-puree",
  "tsagaan-tos",
  "urum",
  "vegetable-oil",
  "vinegar",
  "water",
  "yeast",
  "yogurt",
]);

export function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function recipePhoto(recipe: Pick<Recipe, "name" | "nameEn" | "image">): string | null {
  if (recipe.image) return recipe.image;
  const slug = slugify((recipe.name || recipe.nameEn || "").split("(")[0]);
  return slug ? `/recipes/${slug}.webp` : null;
}

export function foodCutout(ingredient: Pick<Ingredient, "nameEn">): string | null {
  const slug = slugify((ingredient.nameEn || "").replace(/\(.*?\)/g, "").replace(/['’]/g, ""));
  return FOOD_CUTOUTS.has(slug) ? `/foods/${slug}.webp` : null;
}
