import mongoose from "mongoose";
import dotenv from "dotenv";
import Ingredients from "./models/IngredientsModel.js";
import IngredientsData from "./data/ingredients.json" with { type: "json" };

dotenv.config();

const seedIngredients = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
    const formattedData = IngredientsData.map((item) => ({
      ingredientId: item["Ingredient ID"],
      name: item["Mongolian Translation (To Be Filled)"],
      nameEn: item["Ingredient Name"],
      expireDate: item["Expiration Time (To Be Filled)"],
      storageArea: item["Storage Area (To Be Filled)"],
    }));
    console.log(formattedData);
    await Ingredients.insertMany(formattedData);
    console.log("Ingredients imported");
  } catch (error) {
    console.log(error);
  } finally {
    await mongoose.disconnect();
  }
};

seedIngredients();
