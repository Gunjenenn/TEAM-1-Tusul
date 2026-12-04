import mongoose from "mongoose"


const PantryPreferenceSchema = new mongoose.Schema(
    {
        household: {
            type: mongoose.Schema.Types. ObjectId,
            required: true
        },

        ingredient: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },


    },
    {
        timestamps: true
    }
)

const Pantry = mongoose.model("Pantry", PantryPreferenceSchema)
export default Pantry;