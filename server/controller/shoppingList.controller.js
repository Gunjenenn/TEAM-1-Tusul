import ShoppingList from "../models/ShoppingListModel.js";
import Ingredients from "../models/IngredientsModel.js";
import { getOrCreateHousehold } from "../utils/household.js";
import { addToPantry } from "./pantrypreference.constroller.js";
import { convertQuantity } from "../utils/units.js";

export const addShoppingList = async (req, res) => {
  try {
    const body = req.body;
    const household = await getOrCreateHousehold(req.user);

    const isIngredientExist = await Ingredients.findById(body.ingredient);
    if (!isIngredientExist) return res.status(404).json("Орц олдсонгүй");

    const quantity = body.quantity ? Number(body.quantity) : 1;
    const unit = body.unit || "ширхэг";

    const existingItem = await ShoppingList.findOne({
      household: household._id,
      ingredient: body.ingredient,
      isPurchased: false,
    });
    const addedQuantity = existingItem ? convertQuantity(quantity, unit, existingItem.unit) : null;
    if (existingItem && addedQuantity !== null) {
      existingItem.quantity = existingItem.quantity + addedQuantity;
      await existingItem.save();
      return res.status(200).json(await existingItem.populate("ingredient"));
    }

    const list = await ShoppingList.create({
      household: household._id,
      ingredient: body.ingredient,
      quantity: quantity,
      unit: unit,
    });

    res.status(201).json(await list.populate("ingredient"));
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const getShoppingList = async (req, res) => {
  try {
    const household = await getOrCreateHousehold(req.user);

    const getShoppingItems = await ShoppingList.find({
      household: household._id,
    }).populate("ingredient").sort({ addedAt: -1 });

    res.status(200).json(getShoppingItems.filter((item) => item.ingredient !== null));
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const updateShoppingList = async (req, res) => {
  try {
    const body = req.body;
    const household = await getOrCreateHousehold(req.user);

    const item = await ShoppingList.findOne({
      household: household._id,
      _id: req.params.shoppingListId,
    });
    if (!item) {
      return res.status(404).json("Бараа олдсонгүй");
    }

    const isNowPurchased = body.isPurchased === true && item.isPurchased === false;

    if (body.quantity !== undefined) item.quantity = Number(body.quantity);
    if (body.unit !== undefined) item.unit = body.unit;
    if (body.isPurchased !== undefined) item.isPurchased = body.isPurchased;

    if (isNowPurchased) {
      await addToPantry(household._id, item.ingredient, item.quantity, item.unit);
    }
    await item.save();

    res.status(200).json(await item.populate("ingredient"));
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const deleteShoppingList = async (req, res) => {
  try {
    const household = await getOrCreateHousehold(req.user);
    const remove = await ShoppingList.findOneAndDelete({
      household: household._id,
      _id: req.params.shoppingListId,
    })
    if (remove == null) return res.status(404).json("Бараа олдсонгүй")
    res.status(200).json("Устгагдлаа")
  } catch (error) {
    res.status(400).json(error.message);
  }
};
