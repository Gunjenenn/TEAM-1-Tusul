import mongoose from "mongoose"

const FavoriteSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        recipe: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Recipe",
            required: true
        }
    },
    {
        timestamps: true
    }
)

FavoriteSchema.index({ user: 1, recipe: 1 }, { unique: true })

const Favorite = mongoose.model("Favorite", FavoriteSchema)
export default Favorite
