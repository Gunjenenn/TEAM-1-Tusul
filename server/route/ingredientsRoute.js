import express from 'express'
import { addNewIngredients, getAllIngredients } from '../controller/ingredients.controller.js'
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get('/', getAllIngredients)
router.post('/addNewIngre', authMiddleware, addNewIngredients)

export default router
