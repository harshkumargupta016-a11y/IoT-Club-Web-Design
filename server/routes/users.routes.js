import { Router } from "express";
import { isDatabaseConnected } from "../db/connection.js";
import { EventRegistrationModel } from "../db/models/EventRegistration.js";
import { ProjectModel } from "../db/models/Project.js";
import { UserModel, USER_ROLES, USER_STATUSES } from "../db/models/User.js";
import { recordAuditLog } from "../lib/audit.js";
import { readDevStore, writeDevStore } from "../lib/devStore.js";
import { badRequest, notFound } from "../lib/errors.js";
import { asyncHandler, extractRequestMeta, sendSuccess } from "../lib/response.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const usersRouter = Router();

function formatLeaderboardEntry({ id, fullName, role, track, eventsCount, projectsCount }) {
  const points = eventsCount * 25 + projectsCount * 50 + (role !== "participant" ? 20 : 0);
  return {
    id,
    fullName,
    role,
    track: track || "Hardware",
    eventsCount,
    projectsCount,
    points,
  };
}

usersRouter.get(
  "/leaderboard",
  requireAuth,
  asyncHandler(async (_req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const entries = (store.users || []).map((u) => {
        const eventsCount = (store.registrations || []).filter(
          (r) => r.email === u.email && r.status === "confirmed"
        ).length;
        const projectsCount = (store.projects || []).filter(
          (p) => p.createdBy === u.id && p.status !== "archived"
        ).length;
        return formatLeaderboardEntry({
          id: u.id,
          fullName: u.fullName,
          role: u.role,
          track: u.track,
          eventsCount,
          projectsCount,
        });
      });
      entries.sort((a, b) => b.points - a.points);
      return sendSuccess(res, 200, entries.slice(0, 50));
    }

    const [users, regs, projects] = await Promise.all([
      UserModel.find({ status: "active" }).select("fullName email role track").limit(100).lean(),
      EventRegistrationModel.find({ status: "confirmed" }).select("email").lean(),
      ProjectModel.find({ status: { $ne: "archived" } }).select("createdBy").lean(),
    ]);

    const regCounts = new Map();
    for (const r of regs) {
      regCounts.set(r.email, (regCounts.get(r.email) || 0) + 1);
    }
    const projectCounts = new Map();
    for (const p of projects) {
      if (p.createdBy) {
        const uid = p.createdBy.toString();
        projectCounts.set(uid, (projectCounts.get(uid) || 0) + 1);
      }
    }

    const entries = users.map((u) => {
      const id = u._id.toString();
      return formatLeaderboardEntry({
        id,
        fullName: u.fullName,
        role: u.role,
        track: u.track,
        eventsCount: regCounts.get(u.email) || 0,
        projectsCount: projectCounts.get(id) || 0,
      });
    });
    entries.sort((a, b) => b.points - a.points);
    sendSuccess(res, 200, entries.slice(0, 50));
  })
);

usersRouter.get(
  "/",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (_req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      return sendSuccess(
        res,
        200,
        (store.users || []).map((u) => ({
          id: u.id,
          fullName: u.fullName,
          email: u.email,
          role: u.role,
          status: u.status,
          track: u.track || "",
          department: u.department || "",
          createdAt: u.createdAt,
        }))
      );
    }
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
    const nextRole = req.body?.role;
    const nextStatus = req.body?.status;

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const target = (store.users || []).find((u) => u.id === req.params.id);
      if (!target) throw notFound("User not found.");

      if (target.id === req.auth.userId && nextRole && nextRole !== "admin") {
        throw badRequest("Admins cannot demote their own account.");
      }
      if (target.id === req.auth.userId && nextStatus === "suspended") {
        throw badRequest("Admins cannot suspend their own account.");
      }
      if (
        target.role === "admin" &&
        ((nextRole && nextRole !== "admin") || nextStatus === "suspended")
      ) {
        const activeAdmins = (store.users || []).filter(
          (u) => u.role === "admin" && u.status === "active"
        ).length;
        if (activeAdmins <= 1) {
          throw badRequest("Cannot remove or suspend the last active admin.");
        }
      }

      if (nextRole && USER_ROLES.includes(nextRole)) target.role = nextRole;
      if (nextStatus && USER_STATUSES.includes(nextStatus)) target.status = nextStatus;
      writeDevStore(store);

      await recordAuditLog({
        actor: req.auth,
        action: "USER_UPDATED",
        targetType: "User",
        targetId: target.id,
        details: { role: target.role, status: target.status },
        meta: extractRequestMeta(req),
      });

      return sendSuccess(res, 200, {
        id: target.id,
        fullName: target.fullName,
        email: target.email,
        role: target.role,
        status: target.status,
      });
    }

    const target = await UserModel.findById(req.params.id);
    if (!target) throw notFound("User not found.");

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
