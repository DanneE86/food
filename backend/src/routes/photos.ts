import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../db.js";
import { env } from "../config.js";

export async function photoRoutes(app: FastifyInstance) {
  app.post("/photos/meal/:mealId", async (request) => {
    const { mealId } = z
      .object({ mealId: z.string().uuid() })
      .parse(request.params);

    const meal = await prisma.meal.findUnique({ where: { id: mealId } });
    if (!meal) {
      return app.httpErrors.notFound("Måltiden hittades inte");
    }

    const file = await request.file();
    if (!file) {
      return app.httpErrors.badRequest("Ingen bild uppladdad");
    }

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.mimetype)) {
      return app.httpErrors.badRequest("Endast JPEG, PNG och WebP stöds");
    }

    await mkdir(env.UPLOAD_DIR, { recursive: true });

    const ext = file.mimetype.split("/")[1] ?? "jpg";
    const filename = `${mealId}-${randomUUID()}.${ext}`;
    const filePath = path.join(env.UPLOAD_DIR, filename);

    await pipeline(file.file, createWriteStream(filePath));

    const foodPhoto = await prisma.foodPhoto.upsert({
      where: { mealId },
      create: {
        mealId,
        filePath,
        mimeType: file.mimetype,
        aiLabel: null,
        aiConfidence: null,
      },
      update: {
        filePath,
        mimeType: file.mimetype,
      },
    });

    return {
      foodPhoto: {
        ...foodPhoto,
        url: `/uploads/${filename}`,
      },
      message:
        "Bild sparad. AI-igenkänning kan kopplas på senare via Vision Agent.",
    };
  });
}
