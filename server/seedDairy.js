
import mongoose from "mongoose";
import dotenv from "dotenv";
import Recipe from "./models/RecipeModel.js";
import DairyData from "./data/dairyProducts.json" with { type: "json" };

dotenv.config();

const seedDairy = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    const dairyProducts = [];

    let currentProduct = null;

    for (const item of DairyData) {
      if (item["Dish Name"]) {
        if (currentProduct) {
          dairyProducts.push(currentProduct);
        }

        currentProduct = {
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

      if (currentProduct && item["Preparation Instructions"]) {
        currentProduct.instructions.push(
          item["Preparation Instructions"]
        );
      }
    }

    if (currentProduct) {
      dairyProducts.push(currentProduct);
    }

    console.log("Total dairy products:", dairyProducts.length);

    await Recipe.insertMany(dairyProducts);

    console.log("Dairy products imported successfully");

  } catch (error) {
    console.log(error);
  } finally {
    await mongoose.disconnect();
  }
};

seedDairy();
