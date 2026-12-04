import mongoose from "mongoose"

const ShoppingListSchema = new mongoose.schema(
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
            type: Number,
            required: true
        },

        isPurchased: {
            type: Boolean,
            required: true
        },

        addedAt: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
)
const ShoppingList = mongoose.model("ShoppingList", ShoppingListSchema)
export default ShoppingList