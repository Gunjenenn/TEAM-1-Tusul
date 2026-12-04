import mongoose from "mongoose"

const houseHoldSchema = new mongoose.Schema(
    {
        name: {
            type: String
        } ,

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        members: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ]
    },
    {
        timestamps: true
    }
)

const HouseHold = mongoose.model(
    "Household",
    houseHoldSchema
)

export default HouseHold;