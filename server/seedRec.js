
import mongoose from "mongoose";
import dotenv from "dotenv";
import Recipe from "./models/RecipeModel.js";
import MealsData from "./data/traditionalMeals.json" with { type: "json" };

dotenv.config();

const seedRecipes = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    const recipes = [];

    let currentRecipe = null;

    for (const item of MealsData) {
      
      if (item["Dish Name"]) {
        if (currentRecipe) {
          recipes.push(currentRecipe);
        }

        currentRecipe = {
          name: item["Dish Name"],
          nameEn: item["Dish Name"].split("(")[0].trim(),
          description: item["Description"] || "",
          ingredients: [],
          ingredientsText: item["Ingredients"] || "",
          image: "",
          instructions: [],
          cuisine: "Mongolian"
        };
      }

      
      if (currentRecipe && item["Preparation Instructions"]) {
        currentRecipe.instructions.push(
          item["Preparation Instructions"]
        );
      }
    }

    
    if (currentRecipe) {
      recipes.push(currentRecipe);
    }

    console.log("Total recipes:", recipes.length);

    await Recipe.insertMany(recipes);

    console.log("Recipes imported successfully");

  } catch (error) {
    console.log(error);
  } finally {
    await mongoose.disconnect();
  }
};

seedRecipes();
