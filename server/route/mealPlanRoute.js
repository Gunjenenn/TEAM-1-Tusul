import express from "express"
import { getMealPlans, addMealPlan, deleteMealPlan } from "../controller/mealPlan.controller.js"
import { authMiddleware } from "../middleware/authMiddleware.js"

const router = express.Router()

router.get('/mealPlans', authMiddleware, getMealPlans)
router.post('/mealPlans', authMiddleware, addMealPlan)
router.delete('/mealPlans/:mealPlanId', authMiddleware, deleteMealPlan)

export default router
