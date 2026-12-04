export type Language = "mn" | "en";

const mn = {
  "app.name": "Tanii Minii kiichen",
  "common.save": "Хадгалах",
  "common.cancel": "Болих",
  "common.edit": "Засах",
  "common.delete": "Устгах",
  "common.add": "Нэмэх",
  "common.close": "Хаах",
  "common.details": "Дэлгэрэнгүй",
  "common.remove": "Хасах",
  "common.all": "Бүгд",
  "common.other": "Бусад",
  "common.wait": "Түр хүлээнэ үү...",
  "error.generic": "Алдаа гарлаа",
  "error.network": "Сервертэй холбогдсонгүй",

  "nav.dashboard": "Самбар",
  "nav.fridge": "Хөргөгч",
  "nav.ingredients": "Орцууд",
  "nav.recipes": "Жор",
  "nav.shopping": "Авах зүйлс",
  "nav.mealPlan": "Төлөвлөгөө",
  "nav.favorites": "Хадгалсан",
  "nav.login": "Нэвтрэх",
  "nav.signup": "Бүртгүүлэх",
  "nav.logout": "Гарах",
  "nav.switchLanguage": "EN",

  "auth.login": "Нэвтрэх",
  "auth.signup": "Бүртгүүлэх",
  "auth.username": "Нэр",
  "auth.email": "Имэйл",
  "auth.password": "Нууц үг",
  "auth.passwordHint": "Нууц үг (6+ тэмдэгт)",
  "auth.noAccount": "Бүртгэлгүй юу?",
  "auth.haveAccount": "Бүртгэлтэй юу?",

  "home.title": "Уламжлалт монгол хоол",
  "home.goDashboard": "Самбар руу",
  "notFound.title": "Хуудас олдсонгүй",
  "notFound.home": "Нүүр хуудас",

  "dashboard.title": "Самбар",
  "dashboard.inFridge": "Хөргөгчинд",
  "dashboard.toBuy": "Авах",
  "dashboard.shoppingTitle": "Авах зүйлс",
  "dashboard.nothingToBuy": "Авах зүйл алга",
  "dashboard.seeAll": "Бүгдийг харах",
  "dashboard.canCook": "Хийж болох",
  "dashboard.suggested": "Тохирох жор",
  "dashboard.allRecipes": "Бүх жор",

  "fridge.title": "Миний хөргөгч",
  "fridge.empty": "Хөргөгч хоосон",
  "fridge.addIngredients": "Орц нэмэх",
  "fridge.search": "Хөргөгчөөс хайх",
  "fridge.addOutOfStock": "Дууссаныг жагсаалтад ({count})",
  "fridge.updated": "{name} шинэчлэгдлээ",
  "fridge.deleted": "{name} устгагдлаа",
  "fridge.addedToList": "{count} орц жагсаалтад нэмэгдлээ",

  "status.available": "Байгаа",
  "status.low": "Бага үлдсэн",
  "status.out": "Дууссан",
  "status.expired": "Хугацаа дууссан",

  "alert.out": "{name} дууссан",
  "alert.expired": "Хугацаа дууссан: {name}",
  "alert.expiresSoon": "{name} {days} хоногийн дараа дуусна",
  "alert.low": "{name} бага үлдсэн ({amount})",

  "form.quantity": "Тоо хэмжээ",
  "form.unit": "Нэгж",
  "form.expiry": "Дуусах огноо",
  "form.quantityError": "Тоо хэмжээ 0-ээс бага байж болохгүй",

  "storage.Fridge": "Хөргөгч",
  "storage.Freezer": "Хөлдөөгч",
  "storage.Pantry": "Агуулах",
  "storage.all": "Бүх газар",

  "ingredients.title": "Орцууд",
  "ingredients.search": "Орц хайх",
  "ingredients.results": "{count} илэрц",
  "ingredients.inFridge": "Хөргөгчинд байгаа",
  "ingredients.addToFridge": "Хөргөгчинд нэмэх",
  "ingredients.added": "{name} нэмэгдлээ ({amount})",
  "ingredients.showMore": "Цааш",
  "ingredients.newTitle": "Шинэ орц",
  "ingredients.nameMn": "Монгол нэр",
  "ingredients.nameEn": "Англи нэр",
  "ingredients.storage": "Хадгалах газар",
  "ingredients.shelfLife": "Хадгалах хугацаа",
  "ingredients.create": "Бүртгэх",
  "ingredients.created": "{name} бүртгэгдлээ",

  "recipes.title": "Жор хайх",
  "recipes.myIngredients": "Миний орцууд ({count})",
  "recipes.fromFridge": "Хөргөгчөөс",
  "recipes.clear": "Цэвэрлэх",
  "recipes.searchIngredient": "Орц хайх",
  "recipes.search": "Жор хайх",
  "recipes.allCategories": "Бүх төрөл",
  "recipes.onlyCookable": "Хийж болох",
  "recipes.notFound": "Жор олдсонгүй",
  "recipes.notFoundHint": "Шүүлтүүрээ өөрчилнө үү",
  "category.meal": "Хоол",
  "category.dairy": "Цагаан идээ",

  "card.ingredientCount": "{have}/{total} орц",
  "card.match": "Таарц: {percent}%",
  "card.missing": "Дутуу: {names}",
  "card.allReady": "Бүх орц бэлэн",
  "card.noIngredients": "Орцын мэдээлэл алга",

  "recipe.back": "Буцах",
  "recipe.save": "Хадгалах",
  "recipe.saved": "Хадгалсан",
  "recipe.ingredients": "Орц",
  "recipe.steps": "Хийх арга",
  "recipe.noTranslation": "Монгол орчуулга алга",
  "recipe.toTaste": "амтанд нь",
  "recipe.canReplace": "Орлуулж болно: {names}",
  "recipe.youHave": "Танд {name} байгаа",
  "recipe.youHaveAmount": "Танд {amount}",
  "recipe.have": "Байгаа",
  "recipe.notEnough": "Хүрэлцэхгүй",
  "recipe.missing": "Байхгүй",
  "recipe.addMissing": "Дутууг жагсаалтад нэмэх ({count})",
  "recipe.adding": "Нэмж байна...",
  "recipe.added": "Нэмэгдсэн",
  "recipe.goShopping": "Авах зүйлс рүү",
  "recipe.readyToCook": "Бүх орц бэлэн байна",
  "recipe.addPlan": "Төлөвлөгөөнд нэмэх",
  "recipe.date": "Огноо",
  "recipe.mealTime": "Хоолны цаг",
  "recipe.planAdded": "Төлөвлөгөөнд нэмэгдлээ",

  "mealType.breakfast": "Өглөө",
  "mealType.lunch": "Өдөр",
  "mealType.dinner": "Орой",

  "shopping.title": "Авах зүйлс",
  "shopping.hint": "Авсан гэж тэмдэглэвэл хөргөгчинд нэмэгдэнэ",
  "shopping.typeIngredient": "Орцын нэр бичнэ үү",
  "shopping.noMatch": "Олдсонгүй",
  "shopping.selectFromList": "Жагсаалтаас орц сонгоно уу",
  "shopping.toBuy": "Авах ({count})",
  "shopping.bought": "Авсан ({count})",
  "shopping.clearBought": "Авсныг арилгах",
  "shopping.empty": "Жагсаалт хоосон",
  "shopping.movedToFridge": "{name} хөргөгчинд нэмэгдлээ",

  "mealPlan.title": "Хоолны төлөвлөгөө",
  "mealPlan.chooseRecipe": "Жор сонгох",
  "mealPlan.chooseRecipeError": "Жор сонгоно уу",
  "mealPlan.empty": "Төлөвлөгөө алга",

  "favorites.title": "Хадгалсан жор",
  "favorites.empty": "Хадгалсан жор алга",
  "favorites.findRecipes": "Жор хайх",

  "profile.title": "Профайл",
  "profile.joined": "Бүртгүүлсэн: {date}",
  "profile.saved": "Хадгалагдлаа",
  "profile.fridgeItems": "Хөргөгчинд",
  "profile.bought": "Авсан",
  "profile.favorites": "Хадгалсан",
  "profile.plans": "Төлөвлөсөн",
};

export type TranslationKey = keyof typeof mn;

const en: Record<TranslationKey, string> = {
  "app.name": "Tanii Minii kiichen",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.edit": "Edit",
  "common.delete": "Delete",
  "common.add": "Add",
  "common.close": "Close",
  "common.details": "Details",
  "common.remove": "Remove",
  "common.all": "All",
  "common.other": "Other",
  "common.wait": "Please wait...",
  "error.generic": "Something went wrong",
  "error.network": "Can't reach the server",

  "nav.dashboard": "Dashboard",
  "nav.fridge": "Fridge",
  "nav.ingredients": "Ingredients",
  "nav.recipes": "Recipes",
  "nav.shopping": "Shopping",
  "nav.mealPlan": "Meal plan",
  "nav.favorites": "Favorites",
  "nav.login": "Log in",
  "nav.signup": "Sign up",
  "nav.logout": "Log out",
  "nav.switchLanguage": "МН",

  "auth.login": "Log in",
  "auth.signup": "Sign up",
  "auth.username": "Name",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.passwordHint": "Password (6+ characters)",
  "auth.noAccount": "No account?",
  "auth.haveAccount": "Have an account?",

  "home.title": "Traditional Mongolian food",
  "home.goDashboard": "Go to dashboard",
  "notFound.title": "Page not found",
  "notFound.home": "Home",

  "dashboard.title": "Dashboard",
  "dashboard.inFridge": "In fridge",
  "dashboard.toBuy": "To buy",
  "dashboard.shoppingTitle": "Shopping list",
  "dashboard.nothingToBuy": "Nothing to buy",
  "dashboard.seeAll": "See all",
  "dashboard.canCook": "Ready to cook",
  "dashboard.suggested": "Best matches",
  "dashboard.allRecipes": "All recipes",

  "fridge.title": "My fridge",
  "fridge.empty": "Your fridge is empty",
  "fridge.addIngredients": "Add ingredients",
  "fridge.search": "Search fridge",
  "fridge.addOutOfStock": "Add empty to list ({count})",
  "fridge.updated": "{name} updated",
  "fridge.deleted": "{name} deleted",
  "fridge.addedToList": "{count} items added to the list",

  "status.available": "In stock",
  "status.low": "Low",
  "status.out": "Out",
  "status.expired": "Expired",

  "alert.out": "{name} is out",
  "alert.expired": "Expired: {name}",
  "alert.expiresSoon": "{name} expires in {days} days",
  "alert.low": "{name} is running low ({amount})",

  "form.quantity": "Quantity",
  "form.unit": "Unit",
  "form.expiry": "Expiry date",
  "form.quantityError": "Quantity can't be negative",

  "storage.Fridge": "Fridge",
  "storage.Freezer": "Freezer",
  "storage.Pantry": "Pantry",
  "storage.all": "All places",

  "ingredients.title": "Ingredients",
  "ingredients.search": "Search ingredients",
  "ingredients.results": "{count} results",
  "ingredients.inFridge": "In fridge",
  "ingredients.addToFridge": "Add to fridge",
  "ingredients.added": "{name} added ({amount})",
  "ingredients.showMore": "Show more",
  "ingredients.newTitle": "New ingredient",
  "ingredients.nameMn": "Mongolian name",
  "ingredients.nameEn": "English name",
  "ingredients.storage": "Storage",
  "ingredients.shelfLife": "Shelf life",
  "ingredients.create": "Save",
  "ingredients.created": "{name} saved",

  "recipes.title": "Find recipes",
  "recipes.myIngredients": "My ingredients ({count})",
  "recipes.fromFridge": "From fridge",
  "recipes.clear": "Clear",
  "recipes.searchIngredient": "Search ingredients",
  "recipes.search": "Search recipes",
  "recipes.allCategories": "All types",
  "recipes.onlyCookable": "Ready to cook",
  "recipes.notFound": "No recipes found",
  "recipes.notFoundHint": "Try other filters",
  "category.meal": "Meal",
  "category.dairy": "Dairy",

  "card.ingredientCount": "{have}/{total} ingredients",
  "card.match": "Match: {percent}%",
  "card.missing": "Missing: {names}",
  "card.allReady": "All ingredients ready",
  "card.noIngredients": "No ingredient info",

  "recipe.back": "Back",
  "recipe.save": "Save",
  "recipe.saved": "Saved",
  "recipe.ingredients": "Ingredients",
  "recipe.steps": "Steps",
  "recipe.noTranslation": "No Mongolian translation",
  "recipe.toTaste": "to taste",
  "recipe.canReplace": "Or use: {names}",
  "recipe.youHave": "You have {name}",
  "recipe.youHaveAmount": "You have {amount}",
  "recipe.have": "Have",
  "recipe.notEnough": "Not enough",
  "recipe.missing": "Missing",
  "recipe.addMissing": "Add missing to list ({count})",
  "recipe.adding": "Adding...",
  "recipe.added": "Added",
  "recipe.goShopping": "Go to shopping list",
  "recipe.readyToCook": "You have everything",
  "recipe.addPlan": "Add to meal plan",
  "recipe.date": "Date",
  "recipe.mealTime": "Meal",
  "recipe.planAdded": "Added to meal plan",

  "mealType.breakfast": "Breakfast",
  "mealType.lunch": "Lunch",
  "mealType.dinner": "Dinner",

  "shopping.title": "Shopping list",
  "shopping.hint": "Checked items go to your fridge",
  "shopping.typeIngredient": "Type an ingredient",
  "shopping.noMatch": "No match",
  "shopping.selectFromList": "Pick an ingredient from the list",
  "shopping.toBuy": "To buy ({count})",
  "shopping.bought": "Bought ({count})",
  "shopping.clearBought": "Clear bought",
  "shopping.empty": "Nothing to buy",
  "shopping.movedToFridge": "{name} moved to fridge",

  "mealPlan.title": "Meal plan",
  "mealPlan.chooseRecipe": "Choose recipe",
  "mealPlan.chooseRecipeError": "Choose a recipe",
  "mealPlan.empty": "No plans yet",

  "favorites.title": "Favorites",
  "favorites.empty": "No favorites yet",
  "favorites.findRecipes": "Find recipes",

  "profile.title": "Profile",
  "profile.joined": "Joined: {date}",
  "profile.saved": "Saved",
  "profile.fridgeItems": "In fridge",
  "profile.bought": "Bought",
  "profile.favorites": "Favorites",
  "profile.plans": "Planned",
};

const translations: Record<Language, Record<TranslationKey, string>> = { mn, en };

export type TranslateFunction = (key: TranslationKey, values?: Record<string, string | number>) => string;

export function translate(language: Language, key: TranslationKey, values: Record<string, string | number> = {}): string {
  let text = translations[language][key];
  Object.keys(values).forEach((name) => {
    text = text.replace(`{${name}}`, String(values[name]));
  });
  return text;
}

const LANGUAGE_KEY = "language";

export function getSavedLanguage(): Language {
  try {
    return localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "mn";
  } catch {
    return "mn";
  }
}

export function saveLanguage(language: Language): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
  }
}

const SERVER_MESSAGES_EN: Record<string, string> = {
  "Бараа олдсонгүй": "Item not found",
  "Бүх талбарыг бөглөнө үү": "Please fill in all fields",
  "Жор олдсонгүй": "Recipe not found",
  "Жор, огноо, хоолны төрлийг зөв сонгоно уу": "Choose a recipe, date and meal",
  "Имэйл болон нууц үгээ оруулна уу": "Enter your email and password",
  "Нууц үг буруу байна": "Wrong password",
  "Нууц үг дор хаяж 6 тэмдэгт байна": "Password must be at least 6 characters",
  "Нэгж таарахгүй байна": "Units don't match",
  "Нэр (монгол, англи) шаардлагатай": "Both names are required",
  "Орц болон тоо хэмжээг зөв оруулна уу": "Enter a valid ingredient and quantity",
  "Орц олдсонгүй": "Ingredient not found",
  "Тоо хэмжээ сөрөг байж болохгүй": "Quantity can't be negative",
  "Төлөвлөгөө олдсонгүй": "Plan not found",
  "Хадгалсан жор олдсонгүй": "Favorite not found",
  "Хэрэглэгч олдсонгүй": "User not found",
  "Хэрэглэгчийн нэр хоосон байна": "Name can't be empty",
  "Энэ имэйлээр бүртгэл үүссэн байна": "This email is already registered",
  "Энэ орц аль хэдийн бүртгэлтэй байна": "This ingredient already exists",
};

export function translateServerMessage(message: string, language: Language): string {
  const englishMessage = SERVER_MESSAGES_EN[message];
  if (!englishMessage) return translate(language, "error.generic");
  return language === "en" ? englishMessage : message;
}
