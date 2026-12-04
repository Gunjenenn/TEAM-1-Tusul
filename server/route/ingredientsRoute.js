import express from 'express'
import {addNewIngredients} from '../controller/ingredients.controller.js'
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post('/addNewIngre', authMiddleware, addNewIngredients)

export default router