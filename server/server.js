import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase, disconnectDatabase } from "./db/connection.js";

async function startServer() {
  try {
    await connectDatabase();
    console.log("[IoT Club API] Connected to MongoDB");
  } catch (err) {
    if (env.isProd) {
      console.error(`[IoT Club API] Failed to connect to MongoDB at ${env.mongodbUri}:`, err.message);
      process.exit(1);
    }
    console.warn(
      `[IoT Club API] MongoDB unreachable (${env.mongodbUri}). Serving with local JSON fallback until MongoDB is configured.`
    );
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[IoT Club API] Listening on http://127.0.0.1:${env.port}/api/v1`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer();
