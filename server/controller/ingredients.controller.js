import Ingredients from "../models/IngredientsModel.js"

export const addNewIngredients =async(req, res) => {
    try {
        const body = req.body
        const createIngre = await Ingredients.create({
            name: body.name,
            nameEn: body.nameEn,
            category: body.category,
            image: body.image,
            defaultUnit: body.defaultUnit,
            availableUnit: body.availableUnit,
            isCommon: body.isCommon,
            isActive: body.isActive
        })

       res.status(201).json(createIngre)
    } catch (error) {
        res.status(400).json(error)
    }
}