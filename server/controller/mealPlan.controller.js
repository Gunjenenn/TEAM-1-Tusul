import MealPlan from "../models/MealPlanModel.js";
import Recipe from "../models/RecipeModel.js";
import { getOrCreateHousehold } from "../utils/household.js";

const MEAL_TYPES = ["breakfast", "lunch", "dinner"];

export const getMealPlans = async (req, res) => {
  try {
    const household = await getOrCreateHousehold(req.user);
    const plans = await MealPlan.find({ household: household._id })
      .populate("recipe", "name nameEn category")
      .sort({ date: 1 });
    res.status(200).json(plans.filter((plan) => plan.recipe !== null));
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const addMealPlan = async (req, res) => {
  try {
    const body = req.body;
    if (!body.recipe || !body.date || !MEAL_TYPES.includes(body.mealType)) {
      return res.status(400).json("Жор, огноо, хоолны төрлийг зөв сонгоно уу");
    }

    const recipe = await Recipe.findById(body.recipe);
    if (!recipe) return res.status(404).json("Жор олдсонгүй");

    const household = await getOrCreateHousehold(req.user);
    const plan = await MealPlan.create({
      household: household._id,
      recipe: recipe._id,
      date: body.date,
      mealType: body.mealType,
    });

    res.status(201).json(await plan.populate("recipe", "name nameEn category"));
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const deleteMealPlan = async (req, res) => {
  try {
    const household = await getOrCreateHousehold(req.user);
    const removed = await MealPlan.findOneAndDelete({
      household: household._id,
      _id: req.params.mealPlanId,
    });
    if (!removed) return res.status(404).json("Төлөвлөгөө олдсонгүй");
    res.status(200).json("Устгагдлаа");
  } catch (error) {
    res.status(400).json(error.message);
  }
};
