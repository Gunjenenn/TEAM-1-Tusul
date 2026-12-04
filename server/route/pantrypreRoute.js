
import express from "express";
import {
    addIngredients,
    getIngredients,
    deleteIngredient,
    updateIngredient
} from "../controller/pantrypreference.constroller.js";

import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/addingre", authMiddleware, addIngredients);
router.get("/getIngredients", authMiddleware, getIngredients);
router.delete("/:ingredientId", authMiddleware, deleteIngredient);
router.put('/:ingredientId', authMiddleware, updateIngredient);
export default router;
