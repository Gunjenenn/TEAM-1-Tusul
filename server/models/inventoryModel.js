import mongoose from "mongoose"

const InventorySchema = new mongoose.Schema(
    {
        household: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        ingredients: {
            types: mongoose.Schema.Types.ObjectId,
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

        expiryDate: {
            type: Date,

        },

        addedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
)

const Inventory = mongoose.model("Inventory", InventorySchema)
export default Inventory;