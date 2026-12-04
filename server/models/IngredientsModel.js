import mongoose from "mongoose";

const IngredientsSchema = new mongoose.Schema(
  {
    ingredientId: {
      type: Number,
      required: true,
      unique: true
    },
    name: {
      type: String,
      required: true
    },
    nameEn: {
      type: String,
      required: true
    },
    expireDate: {
      type: String
    },
    storageArea: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

const ingredientsModel = mongoose.model("Ingredients", IngredientsSchema);
export default ingredientsModel;
