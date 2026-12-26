import {
  Favorite,
  Ingredient,
  MealPlan,
  MealType,
  PantryItem,
  Recipe,
  ShoppingListItem,
  User,
} from "./types";
import { getSavedLanguage, translate, translateServerMessage } from "./translations";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const TOKEN_KEY = "token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

async function apiRequest<T>(path: string, method: HttpMethod = "GET", body?: unknown): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(translate(getSavedLanguage(), "error.network"));
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      removeToken();
      window.location.href = "/login";
    }
    throw new Error(getErrorMessage(data));
  }

  return data as T;
}

const memoryCache = new Map<string, Promise<unknown>>();
const CACHE_PREFIX = "api-cache:";
const CACHE_TTL = 10 * 60 * 1000;

function cachedRequest<T>(path: string): Promise<T> {
  const hit = memoryCache.get(path);
  if (hit) return hit as Promise<T>;

  let stored: { at: number; data: T } | null = null;
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + path);
    if (raw) stored = JSON.parse(raw);
  } catch {}

  if (stored && Date.now() - stored.at < CACHE_TTL) {
    const fresh = Promise.resolve(stored.data);
    memoryCache.set(path, fresh);
    return fresh;
  }

  const network = apiRequest<T>(path).then((data) => {
    try {
      localStorage.setItem(CACHE_PREFIX + path, JSON.stringify({ at: Date.now(), data }));
    } catch {}
    return data;
  });

  if (stored) {
    network.catch(() => {});
    const stale = Promise.resolve(stored.data);
    memoryCache.set(path, stale);
    return stale;
  }

  network.catch(() => memoryCache.delete(path));
  const result = network;
  memoryCache.set(path, result);
  return result;
}

function invalidateCache(path: string): void {
  memoryCache.delete(path);
  try {
    localStorage.removeItem(CACHE_PREFIX + path);
  } catch {}
}

function getErrorMessage(data: unknown): string {
  let message = "";
  if (typeof data === "string") message = data;
  if (data && typeof data === "object" && "message" in data) {
    message = String((data as { message: unknown }).message);
  }
  return translateServerMessage(message, getSavedLanguage());
}

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<string>("/login", "POST", { email, password }),
  signup: (username: string, email: string, password: string) =>
    apiRequest<string>("/signup", "POST", { username, email, password }),
  getProfile: () => apiRequest<User>("/profile"),
  updateProfile: (username: string) =>
    apiRequest<{ user: User; token: string }>("/profile", "PUT", { username }),
};

export const ingredientApi = {
  getAll: () => cachedRequest<Ingredient[]>("/ingredients"),
  create: async (ingredient: { name: string; nameEn: string; storageArea: string; expireDate: string }) => {
    const created = await apiRequest<Ingredient>("/ingredients/addNewIngre", "POST", ingredient);
    invalidateCache("/ingredients");
    return created;
  },
};

export const pantryApi = {
  getAll: () => apiRequest<PantryItem[]>("/getIngredients"),
  add: (ingredientId: string, quantity: number, unit: string, expiryDate?: string) =>
    apiRequest<PantryItem>("/addingre", "POST", { ingredient: ingredientId, quantity, unit, expiryDate }),
  update: (pantryId: string, quantity: number, unit: string, expiryDate?: string) =>
    apiRequest<PantryItem>(`/pantry/${pantryId}`, "PUT", { quantity, unit, expiryDate }),
  remove: (pantryId: string) => apiRequest<string>(`/pantry/${pantryId}`, "DELETE"),
};

export const recipeApi = {
  getAll: () => cachedRequest<Recipe[]>("/getRecipe"),
  getById: (recipeId: string) => cachedRequest<Recipe>(`/getRecipeById/${recipeId}`),
};

export const shoppingApi = {
  getAll: () => apiRequest<ShoppingListItem[]>("/getShoppingList"),
  add: (ingredientId: string, quantity: number, unit: string) =>
    apiRequest<ShoppingListItem>("/addShoppingList", "POST", { ingredient: ingredientId, quantity, unit }),
  markPurchased: (itemId: string) =>
    apiRequest<ShoppingListItem>(`/updateShoppingList/${itemId}`, "PUT", { isPurchased: true }),
  remove: (itemId: string) => apiRequest<string>(`/deleteShoppingList/${itemId}`, "DELETE"),
};

export const favoriteApi = {
  getAll: () => apiRequest<Favorite[]>("/favorites"),
  add: (recipeId: string) => apiRequest<Favorite>(`/favorites/${recipeId}`, "POST"),
  remove: (recipeId: string) => apiRequest<string>(`/favorites/${recipeId}`, "DELETE"),
};

export const mealPlanApi = {
  getAll: () => apiRequest<MealPlan[]>("/mealPlans"),
  add: (recipeId: string, date: string, mealType: MealType) =>
    apiRequest<MealPlan>("/mealPlans", "POST", { recipe: recipeId, date, mealType }),
  remove: (mealPlanId: string) => apiRequest<string>(`/mealPlans/${mealPlanId}`, "DELETE"),
};
