import { mkdir } from "node:fs/promises";
import { buildApp } from "./app.js";
import { env } from "./config.js";

async function main() {
  await mkdir(env.UPLOAD_DIR, { recursive: true });

  const app = await buildApp();

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    console.log(`Mat API körs på http://localhost:${env.PORT}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

main();
