import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { notFound } from "./lib/errors.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { requestIdMiddleware } from "./middleware/requestId.js";
import { sanitizeMongoOperators } from "./middleware/sanitize.js";
import { auditLogsRouter } from "./routes/auditLogs.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { eventsRouter } from "./routes/events.routes.js";
import { hackathonsRouter } from "./routes/hackathons.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import { homeConfigRouter } from "./routes/homeConfig.routes.js";
import { membershipRouter } from "./routes/membership.routes.js";
import { projectsRouter } from "./routes/projects.routes.js";
import { usersRouter } from "./routes/users.routes.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(requestIdMiddleware);
  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(sanitizeMongoOperators);

  app.use("/api/v1/health", healthRouter);
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/membership", membershipRouter);
  app.use("/api/v1/home-config", homeConfigRouter);
  app.use("/api/v1/events", eventsRouter);
  app.use("/api/v1/hackathons", hackathonsRouter);
  app.use("/api/v1/projects", projectsRouter);
  app.use("/api/v1/users", usersRouter);
  app.use("/api/v1/audit-logs", auditLogsRouter);

  app.use((_req, _res, next) => {
    next(notFound("API route not found"));
  });

  app.use(errorHandler);

  return app;
}
