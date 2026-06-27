import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../db.js";

const createUserSchema = z.object({
  email: z.string().email(),
  displayName: z.string().min(1).max(100).optional(),
  calorieGoal: z.number().int().positive().optional(),
  proteinGoalG: z.number().positive().optional(),
  carbsGoalG: z.number().positive().optional(),
  fatGoalG: z.number().positive().optional(),
});

export async function userRoutes(app: FastifyInstance) {
  app.get("/users", async () => {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        displayName: true,
        calorieGoal: true,
        proteinGoalG: true,
        carbsGoalG: true,
        fatGoalG: true,
        createdAt: true,
      },
    });
    return { users };
  });

  app.post("/users", async (request) => {
    const body = createUserSchema.parse(request.body);
    const user = await prisma.user.create({ data: body });
    return { user };
  });

  app.get("/users/:id", async (request) => {
    const { id } = z.object({ id: z.string().uuid() }).parse(request.params);
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return app.httpErrors.notFound("Användaren hittades inte");
    }
    return { user };
  });
}
