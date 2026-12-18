import { AuditLogModel } from "../db/models/AuditLog.js";
import { isDatabaseConnected } from "../db/connection.js";
import { createLocalId, readDevStore, writeDevStore } from "./devStore.js";

/**
 * Record an admin or security audit event (persists to MongoDB or local dev store).
 */
export async function recordAuditLog({ actor, action, targetType, targetId, details, meta }) {
  if (!isDatabaseConnected()) {
    try {
      const store = readDevStore();
      store.auditLogs ||= [];
      store.auditLogs.unshift({
        id: createLocalId("log"),
        actorEmail: actor?.email || "system",
        action,
        targetType,
        targetId: targetId ? String(targetId) : "",
        details: details || null,
        ipAddress: meta?.ipAddress || "",
        createdAt: new Date().toISOString(),
      });
      store.auditLogs = store.auditLogs.slice(0, 200);
      writeDevStore(store);
    } catch {
      // Audit write failures should not crash primary user flows
    }
    return;
  }

  try {
    await AuditLogModel.create({
      actorId: actor?._id || actor?.userId || undefined,
      actorEmail: actor?.email || undefined,
      action,
      targetType,
      targetId: targetId ? String(targetId) : undefined,
      details,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
    });
  } catch {
    // Audit write failures should not crash primary user flows
  }
}
