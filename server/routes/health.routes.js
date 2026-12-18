import { Router } from "express";
import { isDatabaseConnected } from "../db/connection.js";
import { sendSuccess } from "../lib/response.js";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const dbReady = isDatabaseConnected();
  return sendSuccess(res, dbReady ? 200 : 503, {
    status: dbReady ? "ok" : "degraded",
    database: dbReady ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});
