import mongoose from "mongoose"
import cors from "cors"
import express from "express"
import userRoute from "./route/authRoute.js"
import pantry from "./route/pantrypreRoute.js"
import ingredientsRoute from "./route/ingredientsRoute.js"
import recipeRoute from "./route/recipeRoute.js"
import shoppingListRoute from "./route/shoppingListRoute.js"
import favoriteRoute from "./route/favoriteRoute.js"
import mealPlanRoute from "./route/mealPlanRoute.js"
import dotenv from "dotenv";
dotenv.config();

const app = express()
const PORT = process.env.PORT || 8080

app.use(express.json())
app.use(cors())
app.use('/', userRoute)
app.use('/', pantry)
app.use('/ingredients', ingredientsRoute)
app.use('/', recipeRoute)
app.use('/', shoppingListRoute)
app.use('/', favoriteRoute)
app.use('/', mealPlanRoute)

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((error) => console.log("MongoDB connection error:", error.message))

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`)
  })
}

export default app
