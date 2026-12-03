import mongoose from "mongoose"

const MealPlanSchema = mongoose.schema(
    {
        household: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        recipe: {
            type: String,
            required: true
        },

        mealTypes: {
            type: String,
            required: true
        },

        
    },
    {
        timestamps: true
    }
)

const MealPlan = mongoose.model("MealPlan", MealPlanSchema)
export default MealPlan