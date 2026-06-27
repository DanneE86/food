import path from "node:path";
import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import { env } from "./config.js";
import { healthRoutes } from "./routes/health.js";
import { userRoutes } from "./routes/users.js";
import { productRoutes } from "./routes/products.js";
import { mealRoutes } from "./routes/meals.js";
import { photoRoutes } from "./routes/photos.js";

export async function buildApp() {
  const app = Fastify({
    logger: env.NODE_ENV === "development",
  });

  await app.register(cors, {
    origin: env.CORS_ORIGINS
      ? env.CORS_ORIGINS.split(",").map((o) => o.trim())
      : true,
  });
  await app.register(multipart, {
    limits: { fileSize: 10 * 1024 * 1024 },
  });

  const uploadRoot = path.resolve(env.UPLOAD_DIR);
  await app.register(fastifyStatic, {
    root: uploadRoot,
    prefix: "/uploads/",
    decorateReply: false,
  });

  await app.register(healthRoutes);
  await app.register(userRoutes, { prefix: "/api" });
  await app.register(productRoutes, { prefix: "/api" });
  await app.register(mealRoutes, { prefix: "/api" });
  await app.register(photoRoutes, { prefix: "/api" });

  return app;
}
