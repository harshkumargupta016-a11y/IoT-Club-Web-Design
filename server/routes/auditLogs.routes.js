import { Router } from "express";
import { AuditLogModel } from "../db/models/AuditLog.js";
import { asyncHandler, sendSuccess } from "../lib/response.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const auditLogsRouter = Router();

auditLogsRouter.get(
  "/",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const logs = await AuditLogModel.find().sort({ createdAt: -1 }).limit(100).lean();
    sendSuccess(
      res,
      200,
      logs.map((entry) => ({
        id: entry._id.toString(),
        actorEmail: entry.actorEmail || "system",
        action: entry.action,
        targetType: entry.targetType,
        targetId: entry.targetId || "",
        details: entry.details || null,
        createdAt: entry.createdAt,
      }))
    );
  })
);
