import Pantry from "../models/PantryPreferenceModel.js";
import Ingredients from "../models/IngredientsModel.js";
import { getOrCreateHousehold } from "../utils/household.js";
import { convertQuantity } from "../utils/units.js";

export const addToPantry = async (householdId, ingredientId, quantity, unit, expiryDate) => {
  const existing = await Pantry.findOne({ household: householdId, ingredient: ingredientId });

  if (existing) {
    const addedQuantity = convertQuantity(quantity, unit || existing.unit, existing.unit);
    if (addedQuantity === null) {
      throw new Error("Нэгж таарахгүй байна");
    }
    existing.quantity = existing.quantity + addedQuantity;
    if (expiryDate) existing.expiryDate = expiryDate;
    return existing.save();
  }

  return Pantry.create({
    household: householdId,
    ingredient: ingredientId,
    quantity: quantity,
    unit: unit || "ширхэг",
    expiryDate: expiryDate,
  });
};

export const addIngredients = async (req, res) => {
  try {
    const body = req.body;
    if (!body.ingredient || body.quantity === undefined || Number(body.quantity) < 0) {
      return res.status(400).json("Орц болон тоо хэмжээг зөв оруулна уу");
    }

    const isIngredientExist = await Ingredients.findById(body.ingredient);
    if (!isIngredientExist) return res.status(404).json("Орц олдсонгүй");

    const household = await getOrCreateHousehold(req.user);
    const pantryItem = await addToPantry(
      household._id, body.ingredient, body.quantity, body.unit, body.expiryDate
    );

    res.status(201).json(await pantryItem.populate("ingredient"));
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const getIngredients = async (req, res) => {
  try {
    const household = await getOrCreateHousehold(req.user);

    const getPantry = await Pantry.find({
      household: household._id,
    }).populate("ingredient");

    res.status(200).json(getPantry.filter((item) => item.ingredient !== null));
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const deleteIngredient = async (req, res) => {
  try {
    const household = await getOrCreateHousehold(req.user);

    const deletePantry = await Pantry.findOneAndDelete({
      household: household._id,
      _id: req.params.pantryId,
    });

    if (!deletePantry) {
      return res.status(404).json("Орц олдсонгүй");
    }

    res.status(200).json("Орц устгагдлаа");
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const updateIngredient = async (req, res) => {
  try {
    const body = req.body;
    if (body.quantity !== undefined && Number(body.quantity) < 0) {
      return res.status(400).json("Тоо хэмжээ сөрөг байж болохгүй");
    }

    const household = await getOrCreateHousehold(req.user);

    const updateInfo = await Pantry.findOneAndUpdate(
      {
        household: household._id,
        _id: req.params.pantryId,
      },
      {
        quantity: body.quantity,
        unit: body.unit,
        expiryDate: body.expiryDate || null,
      },
      {
        new: true,
        runValidators: true
      },
    ).populate("ingredient");

    if (!updateInfo) {
      return res.status(404).json("Орц олдсонгүй");
    }
    return res.status(200).json(updateInfo);
  } catch (error) {
    return res.status(400).json(error.message);
  }
};
