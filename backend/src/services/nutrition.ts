export type NutritionPer100g = {
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
};

export function scaleNutrition(
  per100g: NutritionPer100g,
  quantityG: number,
): NutritionPer100g {
  const factor = quantityG / 100;
  return {
    caloriesKcal: round(per100g.caloriesKcal * factor),
    proteinG: round(per100g.proteinG * factor),
    carbsG: round(per100g.carbsG * factor),
    fatG: round(per100g.fatG * factor),
    fiberG: per100g.fiberG !== undefined ? round(per100g.fiberG * factor) : undefined,
  };
}

export function sumNutrition(items: NutritionPer100g[]): NutritionPer100g {
  return items.reduce(
    (acc, item) => ({
      caloriesKcal: round(acc.caloriesKcal + item.caloriesKcal),
      proteinG: round(acc.proteinG + item.proteinG),
      carbsG: round(acc.carbsG + item.carbsG),
      fatG: round(acc.fatG + item.fatG),
      fiberG:
        acc.fiberG !== undefined || item.fiberG !== undefined
          ? round((acc.fiberG ?? 0) + (item.fiberG ?? 0))
          : undefined,
    }),
    { caloriesKcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );
}

function round(value: number, decimals = 1): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}
