import { prisma } from "../db.js";
import { sumNutrition } from "./nutrition.js";

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function refreshDailyLog(userId: string, date: Date) {
  const dayStart = startOfDay(date);
  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const meals = await prisma.meal.findMany({
    where: {
      userId,
      eatenAt: { gte: dayStart, lt: dayEnd },
    },
    include: { items: true },
  });

  const totals = sumNutrition(
    meals.flatMap((meal) =>
      meal.items.map((item) => ({
        caloriesKcal: item.caloriesKcal,
        proteinG: item.proteinG,
        carbsG: item.carbsG,
        fatG: item.fatG,
      })),
    ),
  );

  return prisma.dailyLog.upsert({
    where: {
      userId_logDate: { userId, logDate: dayStart },
    },
    create: {
      userId,
      logDate: dayStart,
      totalCalories: totals.caloriesKcal,
      totalProteinG: totals.proteinG,
      totalCarbsG: totals.carbsG,
      totalFatG: totals.fatG,
      mealCount: meals.length,
    },
    update: {
      totalCalories: totals.caloriesKcal,
      totalProteinG: totals.proteinG,
      totalCarbsG: totals.carbsG,
      totalFatG: totals.fatG,
      mealCount: meals.length,
    },
  });
}
