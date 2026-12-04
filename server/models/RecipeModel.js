import mongoose from "mongoose"

const RecipeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true

        },
        
        ingrediants: {
            type: Array,
            required: true
        },

        nameEn: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        image: {
            type: String,
            required: true
        },

        instructions: {
            type: Array,
            required: true
        },

        cuisine: {
            type: String,
            required: true
        },


    },
    {
        timestamps: true
    }
)

const Recipe = mongoose.model("Recipe", RecipeSchema)
export default Recipe