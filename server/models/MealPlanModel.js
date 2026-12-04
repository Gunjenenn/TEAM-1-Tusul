import mongoose from "mongoose"

const MealPlanSchema = new mongoose.Schema(
    {
        household: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Household",
            required: true
        },

        recipe: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Recipe",
            required: true
        },

        date: {
            type: String,
            required: true
        },

        mealType: {
            type: String,
            enum: ["breakfast", "lunch", "dinner"],
            required: true
        }
    },
    {
        timestamps: true
    }
)

const MealPlan = mongoose.model("MealPlan", MealPlanSchema)
export default MealPlan
