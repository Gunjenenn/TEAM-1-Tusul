import express from "express"
import { getFavorites, addFavorite, removeFavorite } from "../controller/favorite.controller.js"
import { authMiddleware } from "../middleware/authMiddleware.js"

const router = express.Router()

router.get('/favorites', authMiddleware, getFavorites)
router.post('/favorites/:recipeId', authMiddleware, addFavorite)
router.delete('/favorites/:recipeId', authMiddleware, removeFavorite)

export default router
