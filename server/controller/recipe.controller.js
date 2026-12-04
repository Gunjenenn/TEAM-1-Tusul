import Recipe from "../models/RecipeModel.js";
export const addRecipe = async (req, res) => {
 try {
     const body = req.body;
  if (
    !body.name ||
    !body.nameEn ||
    !body.description ||
    !Array.isArray(body.ingredients) ||
    body.ingredients.length === 0 ||
    !body.image ||
    !Array.isArray(body.instructions) ||
    body.instructions.length === 0 ||
    !body.cuisine
  ) {
    return res.status(400).json("Required fields are missing");
  }

  const createRecipe = await Recipe.create({
    name: body.name,
    nameEn: body.nameEn,
    description: body.description,
    ingredients: body.ingredients,
    image: body.image,
    instructions: body.instructions,
    cuisine: body.cuisine,
  });
  return res.status(201).json(createRecipe);
 } catch (error) {
    res.status(400).json(error)
 }
};

export const getRecipe = async (req, res) => {
    const body = req.body
   try {
     const isRecipesExist = await Recipe.find()
    return res.status(200).json(isRecipesExist);
   } catch (error) {
    res.status(400).json(error)
   }
};  

export const getRecipeById = async (req, res) => {
    try {
        const isRecipeExist = await Recipe.findById(req.params.recipeId)
        if (isRecipeExist) return res.status(200).json(isRecipeExist)
        res.status(404).json("Recipe not found")
    } catch (error) {
        res.status(400).json(error)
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
        res.status(400).json(error)
    }
};
