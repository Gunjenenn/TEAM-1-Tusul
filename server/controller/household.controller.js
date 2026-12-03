
import Household from "../models/houseHoldModel.js"

export const createHousehold = async(req, res) => {
    try {
        const body = req.body
        const household = await Household.create({
            name: body.name,
            owner: req.user._id,
            members: [req.user._id]
        })

        res.status(201).json("household created successfully")
    } catch (error) {
        res.status(400).json(error)
    }
}

export const getHousehold = async(req, res) => {
    try {
       const isHouseholdExist = await Household.findOne({
        owner: req.user._id,
       })
       if (isHouseholdExist) {
        return (
            res.status(200).json(isHouseholdExist)
        )
       } else {
        return (
            res.status(404).json("household not found")
        )
       }
    } catch (error) {
        res.status(400).json(error)
    }
}