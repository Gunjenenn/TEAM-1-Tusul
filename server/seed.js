import mongoose from "mongoose";
import dotenv from "dotenv";
import Ingredients from "./models/IngredientsModel.js";
import Recipe from "./models/RecipeModel.js";
import Pantry from "./models/PantryPreferenceModel.js";
import ShoppingList from "./models/ShoppingListModel.js";
import Favorite from "./models/FavoriteModel.js";
import MealPlan from "./models/MealPlanModel.js";
import IngredientsData from "./data/ingredients.json" with { type: "json" };
import MongolianIngredientsData from "./data/mongolianIngredients.json" with { type: "json" };
import MealsData from "./data/traditionalMeals.json" with { type: "json" };
import DairyData from "./data/dairyProducts.json" with { type: "json" };
import RecipeIngredientsMap from "./data/recipeIngredients.json" with { type: "json" };
import RecipeTranslations from "./data/recipeTranslations.json" with { type: "json" };

dotenv.config();

const formatIngredient = (item) => ({
  ingredientId: item["Ingredient ID"],
  name: item["Mongolian Translation (To Be Filled)"],
  nameEn: item["Ingredient Name"],
  expireDate: item["Expiration Time (To Be Filled)"],
  storageArea: item["Storage Area (To Be Filled)"],
});

const seedIngredients = async () => {
  const allIngredients = [...IngredientsData, ...MongolianIngredientsData].map(formatIngredient);

  const operations = allIngredients.map((ingredient) => ({
    updateOne: {
      filter: { ingredientId: ingredient.ingredientId },
      update: { $set: ingredient },
      upsert: true,
    },
  }));
  await Ingredients.bulkWrite(operations);
  console.log("Ingredients:", allIngredients.length);
};

const groupRowsIntoRecipes = (rows, category) => {
  const recipes = [];
  let currentRecipe = null;

  for (const row of rows) {
    if (row["Dish Name"]) {
      currentRecipe = {
        name: row["Dish Name"],
        nameEn: row["Dish Name"].split("(")[0].trim(),
        description: row["Description"] || "",
        ingredientsText: row["Ingredients"] || "",
        instructions: [],
        cuisine: "Mongolian",
        category: category,
      };
      const translation = RecipeTranslations[currentRecipe.nameEn];
      currentRecipe.descriptionMn = translation ? translation.description : "";
      currentRecipe.instructionsMn = translation ? translation.instructions : [];
      recipes.push(currentRecipe);
    }
    if (currentRecipe && row["Preparation Instructions"]) {
      currentRecipe.instructions.push(row["Preparation Instructions"]);
    }
  }
  return recipes;
};

const linkRecipeIngredients = (recipe, objectIdByIngredientId) => {
  const mappedIngredients = RecipeIngredientsMap[recipe.nameEn];
  if (!mappedIngredients) {
    console.log("WARNING: no ingredient mapping for", recipe.nameEn);
    return [];
  }

  return mappedIngredients.map((item) => {
    const objectId = objectIdByIngredientId[item.id];
    if (!objectId) throw new Error(`Ingredient ID ${item.id} not found (recipe ${recipe.nameEn})`);

    const alternatives = (item.alternatives || []).map((altId) => {
      if (!objectIdByIngredientId[altId]) throw new Error(`Alternative ID ${altId} not found`);
      return objectIdByIngredientId[altId];
    });

    return {
      ingredient: objectId,
      alternatives: alternatives,
      quantity: item.quantity,
      unit: item.unit,
    };
  });
};

const seedRecipes = async () => {
  const ingredientsInDb = await Ingredients.find({}, { ingredientId: 1 });
  const objectIdByIngredientId = ingredientsInDb.reduce((table, ingredient) => {
    table[ingredient.ingredientId] = ingredient._id;
    return table;
  }, {});

  const recipes = [
    ...groupRowsIntoRecipes(MealsData, "meal"),
    ...groupRowsIntoRecipes(DairyData, "dairy"),
  ];

  const operations = recipes.map((recipe) => ({
    updateOne: {
      filter: { name: recipe.name },
      update: { $set: { ...recipe, ingredients: linkRecipeIngredients(recipe, objectIdByIngredientId) } },
      upsert: true,
    },
  }));
  await Recipe.bulkWrite(operations);
  console.log("Recipes:", recipes.length);
};

const removeDuplicates = async () => {
  const ingredientGroups = await Ingredients.aggregate([
    { $sort: { createdAt: 1 } },
    { $group: { _id: "$ingredientId", ids: { $push: "$_id" } } },
    { $match: { "ids.1": { $exists: true } } },
  ]);
  for (const group of ingredientGroups) {
    const [keepId, ...duplicateIds] = group.ids;
    await Pantry.updateMany({ ingredient: { $in: duplicateIds } }, { ingredient: keepId });
    await ShoppingList.updateMany({ ingredient: { $in: duplicateIds } }, { ingredient: keepId });
    await Ingredients.deleteMany({ _id: { $in: duplicateIds } });
  }

  const recipeGroups = await Recipe.aggregate([
    { $sort: { createdAt: 1 } },
    { $group: { _id: "$name", ids: { $push: "$_id" } } },
    { $match: { "ids.1": { $exists: true } } },
  ]);
  for (const group of recipeGroups) {
    const [keepId, ...duplicateIds] = group.ids;
    await Favorite.updateMany({ recipe: { $in: duplicateIds } }, { recipe: keepId });
    await MealPlan.updateMany({ recipe: { $in: duplicateIds } }, { recipe: keepId });
    await Recipe.deleteMany({ _id: { $in: duplicateIds } });
  }

  console.log("Duplicate groups removed:", ingredientGroups.length + recipeGroups.length);
  await Ingredients.syncIndexes();
  await Recipe.syncIndexes();
};

// Renamed dishes: rename the existing document so favorites / meal plans keep pointing at it.
const RECIPE_RENAMES = [
  { from: "Gedes Dotor (Гэдэс дотор)", to: "Tavan Tsul (Таван цул)", nameEn: "Tavan Tsul" },
];

const renameRecipes = async () => {
  for (const rename of RECIPE_RENAMES) {
    const alreadyRenamed = await Recipe.exists({ name: rename.to });
    if (alreadyRenamed) continue;
    const result = await Recipe.updateOne({ name: rename.from }, { $set: { name: rename.to, nameEn: rename.nameEn } });
    if (result.modifiedCount) console.log("Renamed recipe:", rename.from, "->", rename.to);
  }
};

const runSeed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
    await removeDuplicates();
    await seedIngredients();
    await renameRecipes();
    await seedRecipes();
    console.log("Seed finished");
  } catch (error) {
    console.log("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

runSeed();
