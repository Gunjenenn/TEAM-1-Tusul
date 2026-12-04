import express from "express"
import {addRecipe, getRecipe, getRecipeById} from "../controller/recipe.controller.js"

import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post('/addRecipe', addRecipe)
router.get('/getRecipe', getRecipe)
router.get('/getRecipeById/:recipeId', getRecipeById)

export default router