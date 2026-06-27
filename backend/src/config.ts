import path from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadEnv } from "dotenv";
import { z } from "zod";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
loadEnv({ path: path.join(rootDir, ".env") });
loadEnv({ path: path.join(rootDir, "backend", ".env") });

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().default(3000),
  HOST: z.string().default("0.0.0.0"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  JWT_SECRET: z.string().min(8),
  UPLOAD_DIR: z.string().default("./uploads"),
  OPEN_FOOD_FACTS_BASE_URL: z
    .string()
    .url()
    .default("https://world.openfoodfacts.org"),
  CORS_ORIGINS: z.string().optional(),
});

export const env = envSchema.parse(process.env);
