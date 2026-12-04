import HouseHold from "../models/houseHoldModel.js";
import Pantry from "../models/PantryPreferenceModel.js";

export const addIngredients = async (req, res) => {
  try {
    const body = req.body;
    const isHouseholdExist = await HouseHold.findOne({
      owner: req.user._id,
    });
    if (!isHouseholdExist) return res.status(404).json("household not found");
    const isPantryExist = await Pantry.findOne({
      household: isHouseholdExist._id,
      ingredient: body.ingredient,
    });
    if (isPantryExist) return res.status(400).json("ingredient already exist");
    const createPantry = await Pantry.create({
      household: isHouseholdExist._id,
      ingredient: body.ingredient,
      quantity: body.quantity,
      unit: body.unit,
      expiryDate: body.expiryDate,
    });

    res.status(201).json(createPantry);

    
  } catch (error) {
    res.status(400).json(error);
  }
};

export const getIngredients = async (req, res) => {
  try {
    const isHouseholdExist = await HouseHold.findOne({
      owner: req.user._id,
    });

    if (!isHouseholdExist) {
      return res.status(404).json("household not found");
    }

    const getPantry = await Pantry.find({
      household: isHouseholdExist._id,
    }).populate("ingredient");

    res.status(200).json(getPantry);
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const deleteIngredient = async (req, res) => {
  try {
    const isHouseholdExist = await HouseHold.findOne({
      owner: req.user._id,
    });

    if (!isHouseholdExist) {
      return res.status(404).json("household not found");
    }

    const deletePantry = await Pantry.findOneAndDelete({
      household: isHouseholdExist._id,
      _id: req.params.ingredientId,
    });

    if (!deletePantry) {
      return res.status(404).json("ingredient not found");
    }

    res.status(200).json("ingredient deleted successfully");
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const updateIngredient = async (req, res) => {
  try {
    
    const body = req.body;

    const isHouseholdExist = await HouseHold.findOne({
      owner: req.user._id,
    });
    if (!isHouseholdExist) {
      return res.status(404).json("household not found");
    }

    const updateInfo = await Pantry.findOneAndUpdate(
      {
        household: isHouseholdExist._id,
        _id: req.params.ingredientId,
      },
      {
        quantity: body.quantity,
        unit: body.unit,
        expiryDate: body.expiryDate,
      },
      {
        new: true,
         runValidators: true
      },
    );
    if (!updateInfo) {
      return res.status(404).json("ingredient not found");
    } else {
      return res.status(200).json(updateInfo);
    }
  } catch (error) {
    return res.status(400).json(error.message);
  }
};
