import Recipe from "../models/RecipeModel.js";

const populateIngredients = [
  { path: "ingredients.ingredient" },
  { path: "ingredients.alternatives" },
];

export const addRecipe = async (req, res) => {
 try {
     const body = req.body;
  if (
    !body.name ||
    !body.nameEn ||
    !Array.isArray(body.ingredients) ||
    body.ingredients.length === 0 ||
    !Array.isArray(body.instructions) ||
    body.instructions.length === 0
  ) {
    return res.status(400).json("Required fields are missing");
  }

  const createRecipe = await Recipe.create({
    name: body.name,
    nameEn: body.nameEn,
    description: body.description,
    ingredients: body.ingredients,
    ingredientsText: body.ingredientsText,
    image: body.image,
    instructions: body.instructions,
    cuisine: body.cuisine,
    category: body.category,
  });
  return res.status(201).json(createRecipe);
 } catch (error) {
    res.status(400).json(error.message)
 }
};

export const getRecipe = async (req, res) => {
   try {
     const recipes = await Recipe.find().populate(populateIngredients).sort({ name: 1 }).lean()
    res.set({ "Cache-Control": "public, max-age=60, s-maxage=600, stale-while-revalidate=86400", "Vercel-CDN-Cache-Control": "max-age=86400, stale-while-revalidate=604800" })
    return res.status(200).json(recipes);
   } catch (error) {
    res.status(400).json(error.message)
   }
};

export const getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.recipeId).populate(populateIngredients).lean()
        if (recipe) {
            res.set({ "Cache-Control": "public, max-age=60, s-maxage=600, stale-while-revalidate=86400", "Vercel-CDN-Cache-Control": "max-age=86400, stale-while-revalidate=604800" })
            return res.status(200).json(recipe)
        }
        res.status(404).json("Жор олдсонгүй")
    } catch (error) {
        res.status(400).json(error.message)
    }
};

export const deleteRecipe = async (req, res) => {
     try {
        const isRecipeExist = await Recipe.findByIdAndDelete(req.params.recipeId)
        if (isRecipeExist) {
            res.status(200).json("Recipe successfully deleted")
        } else {
            res.status(404).json("recipe not found")
        }
    } catch (error) {
        res.status(400).json(error.message)
    }
};
