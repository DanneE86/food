import type { FastifyInstance } from "fastify";
import { MealType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../db.js";
import { refreshDailyLog } from "../services/daily-log.js";
import { nutritionForQuantity } from "../services/open-food-facts.js";

const mealTypeSchema = z.nativeEnum(MealType);

const createMealSchema = z.object({
  userId: z.string().uuid(),
  mealType: mealTypeSchema,
  eatenAt: z.coerce.date().optional(),
  notes: z.string().max(500).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid().optional(),
        customName: z.string().min(1).max(200).optional(),
        quantityG: z.number().positive(),
        caloriesKcal: z.number().nonnegative().optional(),
        proteinG: z.number().nonnegative().optional(),
        carbsG: z.number().nonnegative().optional(),
        fatG: z.number().nonnegative().optional(),
      }),
    )
    .min(1),
});

export async function mealRoutes(app: FastifyInstance) {
  app.get("/meals", async (request) => {
    const query = z
      .object({
        userId: z.string().uuid(),
        date: z.coerce.date().optional(),
      })
      .parse(request.query);

    const day = query.date ?? new Date();
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const meals = await prisma.meal.findMany({
      where: {
        userId: query.userId,
        eatenAt: { gte: dayStart, lt: dayEnd },
      },
      include: {
        items: { include: { product: true } },
        foodPhoto: true,
      },
      orderBy: { eatenAt: "asc" },
    });

    return { meals };
  });

  app.post("/meals", async (request) => {
    const body = createMealSchema.parse(request.body);
    const eatenAt = body.eatenAt ?? new Date();

    const resolvedItems = await Promise.all(
      body.items.map(async (item) => {
        if (item.productId) {
          const product = await prisma.product.findUnique({
            where: { id: item.productId },
          });
          if (!product) {
            throw app.httpErrors.badRequest(`Produkt saknas: ${item.productId}`);
          }

          const nutrition = nutritionForQuantity(product, item.quantityG);
          return {
            productId: product.id,
            customName: null,
            quantityG: item.quantityG,
            ...nutrition,
          };
        }

        if (!item.customName) {
          throw app.httpErrors.badRequest(
            "Ange productId eller customName för varje rad",
          );
        }

        return {
          productId: null,
          customName: item.customName,
          quantityG: item.quantityG,
          caloriesKcal: item.caloriesKcal ?? 0,
          proteinG: item.proteinG ?? 0,
          carbsG: item.carbsG ?? 0,
          fatG: item.fatG ?? 0,
        };
      }),
    );

    const meal = await prisma.meal.create({
      data: {
        userId: body.userId,
        mealType: body.mealType,
        eatenAt,
        notes: body.notes,
        items: { create: resolvedItems },
      },
      include: {
        items: { include: { product: true } },
        foodPhoto: true,
      },
    });

    const dailyLog = await refreshDailyLog(body.userId, eatenAt);
    return { meal, dailyLog };
  });

  app.get("/nutrition/daily", async (request) => {
    const query = z
      .object({
        userId: z.string().uuid(),
        date: z.coerce.date().optional(),
      })
      .parse(request.query);

    const date = query.date ?? new Date();
    const logDate = new Date(date);
    logDate.setHours(0, 0, 0, 0);

    let dailyLog = await prisma.dailyLog.findUnique({
      where: {
        userId_logDate: { userId: query.userId, logDate },
      },
    });

    if (!dailyLog) {
      dailyLog = await refreshDailyLog(query.userId, date);
    }

    const user = await prisma.user.findUnique({
      where: { id: query.userId },
      select: {
        calorieGoal: true,
        proteinGoalG: true,
        carbsGoalG: true,
        fatGoalG: true,
      },
    });

    return { dailyLog, goals: user };
  });
}
