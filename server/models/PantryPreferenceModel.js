
import mongoose from "mongoose";

const PantryPreferenceSchema = new mongoose.Schema(
    {
        household: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Household",
            required: true
        },

        ingredient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ingredients",
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 0
        },

        unit: {
            type: String,
            required: true
        },

        expiryDate: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

const Pantry = mongoose.model("Pantry", PantryPreferenceSchema);

export default Pantry;
