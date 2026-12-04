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
router.delete("/pantry/:pantryId", authMiddleware, deleteIngredient);
router.put("/pantry/:pantryId", authMiddleware, updateIngredient);
export default router;
