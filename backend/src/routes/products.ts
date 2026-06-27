import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../db.js";
import { lookupBarcode } from "../services/open-food-facts.js";

const scanSchema = z.object({
  barcode: z.string().min(4).max(32),
});

const createProductSchema = z.object({
  barcode: z.string().min(4).max(32).optional(),
  name: z.string().min(1).max(200),
  brand: z.string().max(200).optional(),
  imageUrl: z.string().url().optional(),
  caloriesKcal: z.number().nonnegative(),
  proteinG: z.number().nonnegative().default(0),
  carbsG: z.number().nonnegative().default(0),
  fatG: z.number().nonnegative().default(0),
  fiberG: z.number().nonnegative().optional(),
  servingSizeG: z.number().positive().optional(),
  servingLabel: z.string().max(100).optional(),
});

export async function productRoutes(app: FastifyInstance) {
  app.get("/products", async (request) => {
    const query = z
      .object({
        q: z.string().min(1).optional(),
        limit: z.coerce.number().int().min(1).max(50).default(20),
      })
      .parse(request.query);

    const products = await prisma.product.findMany({
      where: query.q
        ? {
            OR: [
              { name: { contains: query.q, mode: "insensitive" } },
              { brand: { contains: query.q, mode: "insensitive" } },
              { barcode: { contains: query.q } },
            ],
          }
        : undefined,
      orderBy: { name: "asc" },
      take: query.limit,
    });

    return { products };
  });

  app.get("/products/barcode/:barcode", async (request) => {
    const { barcode } = z
      .object({ barcode: z.string().min(4).max(32) })
      .parse(request.params);

    const normalized = barcode.replace(/\D/g, "");
    const cached = await prisma.product.findUnique({
      where: { barcode: normalized },
    });

    if (cached) {
      return { product: cached, source: "cache" };
    }

    const external = await lookupBarcode(normalized);
    if (!external) {
      return app.httpErrors.notFound("Produkten hittades inte");
    }

    const product = await prisma.product.upsert({
      where: { barcode: normalized },
      create: {
        barcode: normalized,
        name: external.name,
        brand: external.brand,
        imageUrl: external.imageUrl,
        caloriesKcal: external.caloriesKcal,
        proteinG: external.proteinG,
        carbsG: external.carbsG,
        fatG: external.fatG,
        fiberG: external.fiberG,
        servingLabel: external.servingLabel,
        source: external.source,
        externalId: external.externalId,
      },
      update: {
        name: external.name,
        brand: external.brand,
        imageUrl: external.imageUrl,
        caloriesKcal: external.caloriesKcal,
        proteinG: external.proteinG,
        carbsG: external.carbsG,
        fatG: external.fatG,
        fiberG: external.fiberG,
        servingLabel: external.servingLabel,
        source: external.source,
        externalId: external.externalId,
      },
    });

    return { product, source: "open_food_facts" };
  });

  app.post("/products/scan", async (request) => {
    const body = scanSchema.parse(request.body);
    const normalized = body.barcode.replace(/\D/g, "");

    const cached = await prisma.product.findUnique({
      where: { barcode: normalized },
    });
    if (cached) {
      return { product: cached, source: "cache" };
    }

    const external = await lookupBarcode(normalized);
    if (!external) {
      return app.httpErrors.notFound("Produkten hittades inte i Open Food Facts");
    }

    const product = await prisma.product.create({
      data: {
        barcode: normalized,
        name: external.name,
        brand: external.brand,
        imageUrl: external.imageUrl,
        caloriesKcal: external.caloriesKcal,
        proteinG: external.proteinG,
        carbsG: external.carbsG,
        fatG: external.fatG,
        fiberG: external.fiberG,
        servingLabel: external.servingLabel,
        source: external.source,
        externalId: external.externalId,
      },
    });

    return { product, source: "open_food_facts" };
  });

  app.post("/products", async (request) => {
    const body = createProductSchema.parse(request.body);

    const product = await prisma.product.create({
      data: {
        ...body,
        barcode: body.barcode?.replace(/\D/g, ""),
        source: "MANUAL",
      },
    });

    return { product };
  });
}
