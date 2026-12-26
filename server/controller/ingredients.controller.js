import Ingredients from "../models/IngredientsModel.js"

export const getAllIngredients = async (req, res) => {
    try {
        const ingredients = await Ingredients.find().sort({ name: 1 }).lean()
        res.set({ "Cache-Control": "public, max-age=60, s-maxage=600, stale-while-revalidate=86400", "Vercel-CDN-Cache-Control": "max-age=86400, stale-while-revalidate=604800" })
        res.status(200).json(ingredients)
    } catch (error) {
        res.status(400).json(error.message)
    }
}

export const addNewIngredients = async (req, res) => {
    try {
        const body = req.body
        if (!body.name || !body.nameEn) {
            return res.status(400).json("Нэр (монгол, англи) шаардлагатай")
        }

        const escapedName = body.nameEn.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        const isExist = await Ingredients.findOne({ nameEn: new RegExp(`^${escapedName}$`, "i") })
        if (isExist) return res.status(400).json("Энэ орц аль хэдийн бүртгэлтэй байна")

        const lastIngredient = await Ingredients.findOne().sort({ ingredientId: -1 })
        const nextId = lastIngredient ? lastIngredient.ingredientId + 1 : 1

        const createIngre = await Ingredients.create({
            ingredientId: nextId,
            name: body.name.trim(),
            nameEn: body.nameEn.trim(),
            expireDate: body.expireDate,
            storageArea: body.storageArea
        })

       res.status(201).json(createIngre)
    } catch (error) {
        res.status(400).json(error.message)
    }
}
