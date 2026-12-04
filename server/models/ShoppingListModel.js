import mongoose from "mongoose"

const ShoppingListSchema = new mongoose.Schema(
    {
        household: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        ingredient: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        quantity: {
            type: Number,
            required: true
        },

        unit: {
            type: String,
            required: true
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