import { IdentificationSource } from "@prisma/client";
import { env } from "../config.js";
import { scaleNutrition } from "./nutrition.js";

type OffNutriments = {
  "energy-kcal_100g"?: number;
  proteins_100g?: number;
  carbohydrates_100g?: number;
  fat_100g?: number;
  fiber_100g?: number;
};

type OffProduct = {
  code?: string;
  product_name?: string;
  brands?: string;
  image_url?: string;
  serving_size?: string;
  nutriments?: OffNutriments;
};

type OffResponse = {
  status: number;
  product?: OffProduct;
};

export type BarcodeLookupResult = {
  barcode: string;
  name: string;
  brand?: string;
  imageUrl?: string;
  servingLabel?: string;
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  source: IdentificationSource;
  externalId: string;
};

export async function lookupBarcode(
  barcode: string,
): Promise<BarcodeLookupResult | null> {
  const normalized = barcode.replace(/\D/g, "");
  if (!normalized) return null;

  const url = `${env.OPEN_FOOD_FACTS_BASE_URL}/api/v2/product/${normalized}.json`;
  const response = await fetch(url, {
    headers: { "User-Agent": "MatApp/0.1 (dev@mat.local)" },
  });

  if (!response.ok) return null;

  const data = (await response.json()) as OffResponse;
  if (data.status !== 1 || !data.product) return null;

  const product = data.product;
  const nutriments = product.nutriments ?? {};
  const caloriesKcal = nutriments["energy-kcal_100g"] ?? 0;

  if (!product.product_name || caloriesKcal <= 0) return null;

  return {
    barcode: normalized,
    name: product.product_name.trim(),
    brand: product.brands?.split(",")[0]?.trim(),
    imageUrl: product.image_url,
    servingLabel: product.serving_size,
    caloriesKcal,
    proteinG: nutriments.proteins_100g ?? 0,
    carbsG: nutriments.carbohydrates_100g ?? 0,
    fatG: nutriments.fat_100g ?? 0,
    fiberG: nutriments.fiber_100g,
    source: IdentificationSource.BARCODE,
    externalId: `off:${normalized}`,
  };
}

export function nutritionForQuantity(
  product: Pick<
    BarcodeLookupResult,
    "caloriesKcal" | "proteinG" | "carbsG" | "fatG" | "fiberG"
  >,
  quantityG: number,
) {
  return scaleNutrition(
    {
      caloriesKcal: product.caloriesKcal,
      proteinG: product.proteinG,
      carbsG: product.carbsG,
      fatG: product.fatG,
      fiberG: product.fiberG,
    },
    quantityG,
  );
}
