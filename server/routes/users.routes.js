import { Router } from "express";
import { UserModel, USER_ROLES, USER_STATUSES } from "../db/models/User.js";
import { recordAuditLog } from "../lib/audit.js";
import { badRequest, notFound } from "../lib/errors.js";
import { asyncHandler, extractRequestMeta, sendSuccess } from "../lib/response.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const usersRouter = Router();

usersRouter.get(
  "/",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (_req, res) => {
    const users = await UserModel.find()
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    sendSuccess(
      res,
      200,
      users.map((u) => ({
        id: u._id.toString(),
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        status: u.status,
        track: u.track || "",
        department: u.department || "",
        createdAt: u.createdAt,
      }))
    );
  })
);

usersRouter.patch(
  "/:id",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const target = await UserModel.findById(req.params.id);
    if (!target) throw notFound("User not found.");

    const nextRole = req.body?.role;
    const nextStatus = req.body?.status;

    if (target._id.toString() === req.auth.userId && nextRole && nextRole !== "admin") {
      throw badRequest("Admins cannot demote their own account.");
    }
    if (target._id.toString() === req.auth.userId && nextStatus === "suspended") {
      throw badRequest("Admins cannot suspend their own account.");
    }

    if (target.role === "admin" && ((nextRole && nextRole !== "admin") || nextStatus === "suspended")) {
      const activeAdmins = await UserModel.countDocuments({ role: "admin", status: "active" });
      if (activeAdmins <= 1) {
        throw badRequest("Cannot remove or suspend the last active admin.");
      }
    }

    if (nextRole && USER_ROLES.includes(nextRole)) target.role = nextRole;
    if (nextStatus && USER_STATUSES.includes(nextStatus)) target.status = nextStatus;

    await target.save();
    await recordAuditLog({
      actor: req.auth,
      action: "USER_UPDATED",
      targetType: "User",
      targetId: target._id,
      details: { role: target.role, status: target.status },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 200, {
      id: target._id.toString(),
      fullName: target.fullName,
      email: target.email,
      role: target.role,
      status: target.status,
    });
  })
);
