import express from "express"
import {addShoppingList, getShoppingList, updateShoppingList, deleteShoppingList} from "../controller/shoppingList.controller.js"
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router()
router.post('/addShoppingList', authMiddleware, addShoppingList)
router.get('/getShoppingList', authMiddleware, getShoppingList)
router.put('/updateShoppingList/:shoppingListId', authMiddleware, updateShoppingList)
router.delete('/deleteShoppingList/:shoppingListId', authMiddleware, deleteShoppingList)

export default router