import mongoose from "mongoose"

const IngredientsSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: true
        },

        nameEn:{
            type: String,
            required: true
        },

        category:{
            type: String,
            required: true
        }, 

        image: {
            type: String,
            required: true
        },

        defaultUnit: {
            type: Number,
            required: true
        },
        availableUnit: {
            type: Number,
            required: true
        },

        isCommon: {
            type: Boolean,
            required: true
        },

        isActive: {
            type: Boolean,
            required: true
        }
    },
    {
        timestamps: true
    }
)

const ingredientsModel = mongoose.model("Ingredients", IngredientsSchema)
export default ingredientsModel