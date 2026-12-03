import mongoose from "mongoose"
import cors from "cors"
import express from "express"
import userRoute from "./route/authRoute.js"
import householdRoute from "./route/householdRoute.js"
import pantry from "./route/pantrypreRoute.js"
import ingredientsRoute from "./route/ingredientsRoute.js" 
import dotenv from "dotenv";
dotenv.config();


const app = express()


app.use(express.json())
app.use(cors())
app.use('/', userRoute)
app.use('/', householdRoute)
app.use('/', pantry)
app.use('/ingredients', ingredientsRoute)
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.log("MongoDB connection error:", error);
  }
};

connectDB()

app.listen(8080, () => {
    console.log(`Example app listening on port ${8080}`)
})