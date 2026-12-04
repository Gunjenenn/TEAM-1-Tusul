import Favorite from "../models/FavoriteModel.js";
import Recipe from "../models/RecipeModel.js";

export const getFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id })
      .populate({
        path: "recipe",
        populate: [{ path: "ingredients.ingredient" }, { path: "ingredients.alternatives" }],
      })
      .sort({ createdAt: -1 });

    res.status(200).json(favorites.filter((favorite) => favorite.recipe !== null));
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const addFavorite = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) return res.status(404).json("Жор олдсонгүй");

    const isExist = await Favorite.findOne({ user: req.user._id, recipe: recipe._id });
    if (isExist) return res.status(200).json(isExist);

    const favorite = await Favorite.create({ user: req.user._id, recipe: recipe._id });
    res.status(201).json(favorite);
  } catch (error) {
    res.status(400).json(error.message);
  }
};

export const removeFavorite = async (req, res) => {
  try {
    const removed = await Favorite.findOneAndDelete({
      user: req.user._id,
      recipe: req.params.recipeId,
    });
    if (!removed) return res.status(404).json("Хадгалсан жор олдсонгүй");
    res.status(200).json("Хасагдлаа");
  } catch (error) {
    res.status(400).json(error.message);
  }
};
