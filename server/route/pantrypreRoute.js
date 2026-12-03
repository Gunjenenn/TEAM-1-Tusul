
import express from "express";
import {
    addIngredients,
    getIngredients,
    deleteIngredient
} from "../controller/pantrypreference.constroller.js";

import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/addingre", authMiddleware, addIngredients);
router.get("/getIngredients", authMiddleware, getIngredients);
router.delete("/:ingredientId", authMiddleware, deleteIngredient);

export default router;
