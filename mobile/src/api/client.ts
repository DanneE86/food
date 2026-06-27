import { API_URL } from "../config";

const REQUEST_TIMEOUT_MS = 12_000;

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
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      signal: controller.signal,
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
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Timeout mot API (${API_URL}). Kontrollera WiFi och brandvägg.`);
    }
    if (err instanceof TypeError) {
      throw new Error(`Kan inte nå API: ${API_URL}`);
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  getUsers: () => request<{ users: User[] }>("/api/users"),

  getDailyNutrition: (userId: string) =>
    request<{ dailyLog: DailyLog; goals: UserGoals | null }>(
      `/api/nutrition/daily?userId=${encodeURIComponent(userId)}`,
    ),

  getMeals: (userId: string) =>
    request<{ meals: Meal[] }>(`/api/meals?userId=${encodeURIComponent(userId)}`),

  lookupBarcode: (barcode: string) =>
    request<{ product: Product; source: string }>(
      `/api/products/barcode/${encodeURIComponent(barcode)}`,
    ),

  searchProducts: (q: string) =>
    request<{ products: Product[] }>(
      `/api/products?q=${encodeURIComponent(q)}&limit=20`,
    ),

  createMeal: (body: {
    userId: string;
    mealType: MealType;
    items: Array<{
      productId?: string;
      customName?: string;
      quantityG: number;
      caloriesKcal?: number;
    }>;
  }) =>
    request<{ meal: Meal; dailyLog: DailyLog }>("/api/meals", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  uploadMealPhoto: (mealId: string, uri: string) => {
    const form = new FormData();
    form.append("file", {
      uri,
      name: "meal.jpg",
      type: "image/jpeg",
    } as unknown as Blob);
    return request<{ foodPhoto: { url: string }; message: string }>(
      `/api/photos/meal/${mealId}`,
      { method: "POST", body: form },
    );
  },
};
