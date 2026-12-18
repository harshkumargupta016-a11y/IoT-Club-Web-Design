import { AuditLogModel } from "../db/models/AuditLog.js";

/**
 * Record an admin or security audit event (non-blocking if database is briefly unavailable).
 */
export async function recordAuditLog({ actor, action, targetType, targetId, details, meta }) {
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
