import { Router } from "express";
import { isDatabaseConnected } from "../db/connection.js";
import { HackathonModel, HACKATHON_STATUSES } from "../db/models/Hackathon.js";
import { recordAuditLog } from "../lib/audit.js";
import { createLocalId, readDevStore, writeDevStore } from "../lib/devStore.js";
import { badRequest, notFound } from "../lib/errors.js";
import { asyncHandler, extractRequestMeta, sendSuccess, slugify } from "../lib/response.js";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth.js";

export const hackathonsRouter = Router();

function toHackathonDto(doc) {
  return {
    id: doc.id || doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    description: doc.description,
    status: doc.status,
    startsAt: doc.startsAt,
    endsAt: doc.endsAt,
    minTeamSize: doc.minTeamSize,
    maxTeamSize: doc.maxTeamSize,
    isPublic: doc.isPublic,
    createdAt: doc.createdAt,
  };
}

hackathonsRouter.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      return sendSuccess(res, 200, store.hackathons || []);
    }

    const isStaff = req.auth && (req.auth.role === "core" || req.auth.role === "admin");
    const filter = isStaff ? {} : { isPublic: true, status: { $ne: "draft" } };
    const items = await HackathonModel.find(filter).sort({ startsAt: -1 }).lean();
    return sendSuccess(
      res,
      200,
      items.map((h) => toHackathonDto(h))
    );
  })
);

hackathonsRouter.get(
  "/:id",
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const found = (store.hackathons || []).find((h) => h.id === req.params.id);
      if (!found) throw notFound("Hackathon not found.");
      return sendSuccess(res, 200, found);
    }

    const item = await HackathonModel.findById(req.params.id).lean();
    if (!item) throw notFound("Hackathon not found.");
    return sendSuccess(res, 200, toHackathonDto(item));
  })
);

hackathonsRouter.post(
  "/",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    const title = String(req.body?.title || "").trim();
    const description = String(req.body?.description || "").trim();
    const startsAt = req.body?.startsAt ? new Date(req.body.startsAt) : new Date();
    const endsAt = req.body?.endsAt
      ? new Date(req.body.endsAt)
      : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const status = HACKATHON_STATUSES.includes(req.body?.status)
      ? req.body.status
      : "registration_open";

    if (title.length < 3) throw badRequest("Hackathon title must be at least 3 characters.");
    if (!description) throw badRequest("Hackathon description is required.");

    const slug = `${slugify(title) || "hackathon"}-${Date.now().toString(36)}`;

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const created = {
        id: createLocalId("hk"),
        title,
        slug,
        description,
        status,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
        minTeamSize: Number(req.body?.minTeamSize || 1),
        maxTeamSize: Number(req.body?.maxTeamSize || 4),
        isPublic: req.body?.isPublic !== undefined ? Boolean(req.body.isPublic) : true,
        createdAt: new Date().toISOString(),
      };
      store.hackathons.unshift(created);
      writeDevStore(store);
      await recordAuditLog({
        actor: req.auth,
        action: "HACKATHON_CREATED",
        targetType: "Hackathon",
        targetId: created.id,
        details: { title: created.title },
        meta: extractRequestMeta(req),
      });
      return sendSuccess(res, 201, toHackathonDto(created));
    }

    const created = await HackathonModel.create({
      title,
      slug,
      description,
      status,
      startsAt,
      endsAt,
      minTeamSize: Number(req.body?.minTeamSize || 1),
      maxTeamSize: Number(req.body?.maxTeamSize || 4),
      isPublic: req.body?.isPublic !== undefined ? Boolean(req.body.isPublic) : true,
      createdBy: req.auth.userId,
    });

    await recordAuditLog({
      actor: req.auth,
      action: "HACKATHON_CREATED",
      targetType: "Hackathon",
      targetId: created._id,
      meta: extractRequestMeta(req),
    });

    return sendSuccess(res, 201, toHackathonDto(created));
  })
);

hackathonsRouter.delete(
  "/:id",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const next = (store.hackathons || []).filter((h) => h.id !== req.params.id);
      if (next.length === (store.hackathons || []).length) throw notFound("Hackathon not found.");
      store.hackathons = next;
      writeDevStore(store);
      return sendSuccess(res, 200, { deletedId: req.params.id });
    }

    const deleted = await HackathonModel.findByIdAndDelete(req.params.id);
    if (!deleted) throw notFound("Hackathon not found.");
    return sendSuccess(res, 200, { deletedId: req.params.id });
  })
);
