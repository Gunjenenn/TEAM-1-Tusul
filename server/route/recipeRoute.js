import express from "express"
import { addRecipe, getRecipe, getRecipeById, deleteRecipe } from "../controller/recipe.controller.js"

import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post('/addRecipe', authMiddleware, addRecipe)
router.get('/getRecipe', getRecipe)
router.get('/getRecipeById/:recipeId', getRecipeById)
router.delete('/deleteRecipe/:recipeId', authMiddleware, deleteRecipe)

export default router
