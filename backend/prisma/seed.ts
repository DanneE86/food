import { MealType, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@mat.local" },
    update: {},
    create: {
      email: "demo@mat.local",
      displayName: "Demo",
      calorieGoal: 2200,
      proteinGoalG: 140,
      carbsGoalG: 220,
      fatGoalG: 70,
    },
  });

  const product = await prisma.product.upsert({
    where: { barcode: "7310865000000" },
    update: {},
    create: {
      barcode: "7310865000000",
      name: "Filmjölk 3%",
      brand: "Arla",
      caloriesKcal: 58,
      proteinG: 3.5,
      carbsG: 4.5,
      fatG: 3.0,
      servingSizeG: 100,
      servingLabel: "100 g",
      source: "MANUAL",
    },
  });

  const eatenAt = new Date();
  eatenAt.setHours(8, 30, 0, 0);

  const dayStart = new Date(eatenAt);
  dayStart.setHours(0, 0, 0, 0);

  const existingMeal = await prisma.meal.findFirst({
    where: {
      userId: user.id,
      mealType: MealType.BREAKFAST,
      eatenAt: { gte: dayStart },
    },
  });

  if (!existingMeal) {
    await prisma.meal.create({
      data: {
        userId: user.id,
        mealType: MealType.BREAKFAST,
        eatenAt,
        notes: "Seed-frukost",
        items: {
          create: {
            productId: product.id,
            quantityG: 200,
            caloriesKcal: 116,
            proteinG: 7,
            carbsG: 9,
            fatG: 6,
          },
        },
      },
    });
  }

  console.log("Seed klar:");
  console.log(`  userId: ${user.id}`);
  console.log(`  productId: ${product.id}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
