import mongoose from "mongoose"

const ShoppingListSchema = new mongoose.Schema(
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
            default: 1,
            min: 0
        },

        unit: {
            type: String,
            default: ""
        },

        isPurchased: {
            type: Boolean,
            default: false
        },

        addedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
)
const ShoppingList = mongoose.model("ShoppingList", ShoppingListSchema)
export default ShoppingList
