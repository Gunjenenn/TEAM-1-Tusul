import mongoose from "mongoose";

const RecipeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    ingredientsText: {
      type: String,
      default: "",
    },
    ingredients: [
      {
        ingredient: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Ingredients",
          required: true,
        },
        alternatives: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ingredients",
          },
        ],
        quantity: {
          type: Number,
          default: null,
        },
        unit: {
          type: String,
          default: "",
        },
      },
    ],

    nameEn: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    instructions: {
      type: [String],
      required: true,
    },

    descriptionMn: {
      type: String,
      default: "",
    },
    instructionsMn: {
      type: [String],
      default: [],
    },

    cuisine: {
      type: String,
      default: "Mongolian",
    },

    category: {
      type: String,
      enum: ["meal", "dairy"],
      default: "meal",
    },
  },
  {
    timestamps: true,
  },
);

const Recipe = mongoose.model("Recipe", RecipeSchema);
export default Recipe;
