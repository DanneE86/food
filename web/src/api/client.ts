import { apiUrl } from "../config";

export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export type Product = {
  id: string;
  barcode: string | null;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number | null;
  servingSizeG: number | null;
  servingLabel: string | null;
};

export type MealItem = {
  id: string;
  quantityG: number;
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  customName: string | null;
  product: Product | null;
};

export type Meal = {
  id: string;
  mealType: MealType;
  eatenAt: string;
  notes: string | null;
  items: MealItem[];
  foodPhoto: { id: string; filePath: string } | null;
};

export type DailyLog = {
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  mealCount: number;
  logDate: string;
};

export type UserGoals = {
  calorieGoal: number | null;
  proteinGoalG: number | null;
  carbsGoalG: number | null;
  fatGoalG: number | null;
};

export type User = {
  id: string;
  email: string;
  displayName: string | null;
  calorieGoal: number | null;
  proteinGoalG: number | null;
  carbsGoalG: number | null;
  fatGoalG: number | null;
};

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  BREAKFAST: "Frukost",
  LUNCH: "Lunch",
  DINNER: "Middag",
  SNACK: "Mellanmål",
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    let message = text;
    try {
      const json = JSON.parse(text) as { message?: string };
      message = json.message ?? text;
    } catch {
      // keep raw text
    }
    throw new Error(message || `Fel ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  getUsers: () => request<{ users: User[] }>("/api/users"),

  getDailyNutrition: (userId: string, date?: string) => {
    const params = new URLSearchParams({ userId });
    if (date) params.set("date", date);
    return request<{ dailyLog: DailyLog; goals: UserGoals | null }>(
      `/api/nutrition/daily?${params}`,
    );
  },

  getMeals: (userId: string, date?: string) => {
    const params = new URLSearchParams({ userId });
    if (date) params.set("date", date);
    return request<{ meals: Meal[] }>(`/api/meals?${params}`);
  },

  lookupBarcode: (barcode: string) =>
    request<{ product: Product; source: string }>(
      `/api/products/barcode/${encodeURIComponent(barcode)}`,
    ),

  searchProducts: (q: string) =>
    request<{ products: Product[] }>(
      `/api/products?${new URLSearchParams({ q, limit: "20" })}`,
    ),

  createMeal: (body: {
    userId: string;
    mealType: MealType;
    eatenAt?: string;
    notes?: string;
    items: Array<{
      productId?: string;
      customName?: string;
      quantityG: number;
      caloriesKcal?: number;
      proteinG?: number;
      carbsG?: number;
      fatG?: number;
    }>;
  }) =>
    request<{ meal: Meal; dailyLog: DailyLog }>("/api/meals", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  uploadMealPhoto: (mealId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<{ foodPhoto: { url: string }; message: string }>(
      `/api/photos/meal/${mealId}`,
      { method: "POST", body: form },
    );
  },
};
