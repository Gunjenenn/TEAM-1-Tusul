import ShoppingList from "../models/ShoppingListModel.js";
import Household from "../models/houseHoldModel.js";
import Ingredients from "../models/IngredientsModel.js";

export const addShoppingList = async (req, res) => {
  try {
    const body = req.body;
    const isHouseholdExist = await Household.findOne({
      owner: req.user._id,
    });
    if (!isHouseholdExist) return res.status(404).json("household not found");

    const isIngredientExist = await Ingredients.findById(body.ingredient);
    if (!isIngredientExist) return res.status(404).json("Ingredient not found");
    const list = await ShoppingList.create({
      household: isHouseholdExist._id,
      ingredient: body.ingredient,
      quantity: body.quantity,
      unit: body.unit,
    });

    res.status(201).json(list);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const getShoppingList = async (req, res) => {
  try {
   
    const isHouseholdExist = await Household.findOne({
      owner: req.user._id,
    });
    if (!isHouseholdExist) return res.status(404).json("household not found");

    const getShoppingItems = await ShoppingList.find({
      household: isHouseholdExist._id,
    }).populate("ingredient");

    res.status(200).json(getShoppingItems);
  } catch (error) {
    res.status(400).json(error);
  }
};

export const updateShoppingList = async (req, res) => {
  try {
    const body = req.body;
    const isHouseholdExist = await Household.findOne({
      owner: req.user._id,
    });
    if (!isHouseholdExist) return res.status(404).json("household not found");
    const isItemExist = await ShoppingList.findOne({
      household: isHouseholdExist._id,
      _id: req.params.shoppingListId,
    });
    if (!isItemExist) {
      return res.status(404).json("Item not found");
    }
    const newItems = await ShoppingList.findOneAndUpdate(
      {
        household: isHouseholdExist._id,
        _id: req.params.shoppingListId
      },
      {
        ingredient: body.ingredient,
      quantity: body.quantity,
      unit: body.unit,
      },
      {
        new: true,
        runValidators: true
      },
    );
    res.status(200).json(newItems)
  } catch (error) {
    res.status(400).json(error);
  }
};

export const deleteShoppingList = async (req, res) => {
  try {
    const isHouseholdExist = await Household.findOne({
      owner: req.user._id,
    });
    if (!isHouseholdExist) return res.status(404).json("household not found");
    const remove = await ShoppingList.findOneAndDelete({
        household: isHouseholdExist._id,
      _id: req.params.shoppingListId,
    })
    if(remove == null) return res.status(404).json("huselt amjiltgu")
    res.status(200).json('Shopping list deleted successfully')
  } catch (error) {
    res.status(400).json(error);
  }
};
