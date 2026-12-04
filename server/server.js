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

let connection = null

const connectDB = () => {
  if (!connection) {
    connection = mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 }).catch((error) => {
      connection = null
      throw error
    })
  }
  return connection
}

app.use(express.json())
app.use(cors())
app.use(async (req, res, next) => {
  try {
    await connectDB()
    next()
  } catch (error) {
    console.log("MongoDB connection error:", error.message)
    res.status(500).json({ message: error.message })
  }
})
app.use('/', userRoute)
app.use('/', pantry)
app.use('/ingredients', ingredientsRoute)
app.use('/', recipeRoute)
app.use('/', shoppingListRoute)
app.use('/', favoriteRoute)
app.use('/', mealPlanRoute)

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`)
  })
}

export default app
