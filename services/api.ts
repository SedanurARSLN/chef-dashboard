import { Platform } from "react-native";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";

const getBaseUrl = () => {
  const debuggerHost =
    Constants.expoConfig?.hostUri ??
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;

  if (debuggerHost) {
    const host = debuggerHost.split(":")[0];
    return `http://${host}:8080/api`;
  }

  if (Platform.OS === "android") {
    return "http://10.0.2.2:8080/api";
  }
  return "http://localhost:8080/api";
};

const BASE_URL = getBaseUrl();

let _isOffline = false;
export function isOfflineMode(): boolean {
  return _isOffline;
}

export type DishCategory = {
  id: number;
  name: string;
  displayOrder: number;
};

export type Dish = {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  preparationTimeMin: number | null;
  isActive: boolean;
  categoryId: number;
  categoryName: string;
};

export type DishCreateRequest = {
  name: string;
  description?: string;
  imageUrl?: string;
  preparationTimeMin?: number;
  categoryId: number;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Bir hata olustu" }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

async function cachedRequest<T>(
  cacheKey: string,
  path: string,
  options?: RequestInit
): Promise<T> {
  try {
    const data = await request<T>(path, options);
    _isOffline = false;
    AsyncStorage.setItem(
      cacheKey,
      JSON.stringify({ data, ts: Date.now() })
    ).catch(() => {});
    return data;
  } catch (error) {
    const cached = await AsyncStorage.getItem(cacheKey).catch(() => null);
    if (cached) {
      _isOffline = true;
      return (JSON.parse(cached) as { data: T }).data;
    }
    throw error;
  }
}

export type IngredientItem = {
  id: number;
  name: string;
  categoryName: string;
  imageUrl: string | null;
  isPerishable: boolean;
  defaultShelfLifeDays: number | null;
};

export type UnitItem = {
  id: number;
  name: string;
  abbreviation: string;
};

export type RecipeItemRequest = {
  ingredientId: number;
  quantity: number;
  unitId: number;
};

export type RecipeCreateRequest = {
  dishId: number;
  basePortionCount: number;
  notes?: string;
  items: RecipeItemRequest[];
};

export type RecipeItemResponse = {
  id: number;
  ingredientId: number;
  ingredientName: string;
  quantity: number;
  unitId: number;
  unitAbbreviation: string;
};

export type RecipeResponse = {
  id: number;
  dishId: number;
  basePortionCount: number;
  notes: string | null;
  items: RecipeItemResponse[];
};

export type IngredientCategoryItem = {
  id: number;
  name: string;
};

export type IngredientCreateRequest = {
  name: string;
  categoryId: number;
  imageUrl?: string;
};

export const api = {
  getCategories: () =>
    cachedRequest<DishCategory[]>("c_categories", "/dish-categories"),

  getDishes: () => cachedRequest<Dish[]>("c_dishes", "/dishes"),

  getDish: (id: number) =>
    cachedRequest<Dish>(`c_dish_${id}`, `/dishes/${id}`),

  createDish: (data: DishCreateRequest) =>
    request<Dish>("/dishes", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateDish: (id: number, data: DishCreateRequest) =>
    request<Dish>(`/dishes/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteDish: (id: number) =>
    request<void>(`/dishes/${id}`, { method: "DELETE" }),

  getIngredientCategories: () =>
    cachedRequest<IngredientCategoryItem[]>(
      "c_ing_categories",
      "/ingredient-categories"
    ),

  getIngredients: () =>
    cachedRequest<IngredientItem[]>("c_ingredients", "/ingredients"),

  createIngredient: (data: IngredientCreateRequest) =>
    request<IngredientItem>("/ingredients", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getUnits: () => cachedRequest<UnitItem[]>("c_units", "/units"),

  getRecipeByDish: (dishId: number) =>
    cachedRequest<RecipeResponse>(
      `c_recipe_${dishId}`,
      `/recipes/dish/${dishId}`
    ),

  saveRecipe: (data: RecipeCreateRequest) =>
    request<RecipeResponse>("/recipes", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
