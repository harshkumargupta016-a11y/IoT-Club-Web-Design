import { Router } from "express";
import { isDatabaseConnected } from "../db/connection.js";
import { ProjectModel, PROJECT_STATUSES } from "../db/models/Project.js";
import { recordAuditLog } from "../lib/audit.js";
import { createLocalId, readDevStore, writeDevStore } from "../lib/devStore.js";
import { badRequest, forbidden, notFound } from "../lib/errors.js";
import { asyncHandler, extractRequestMeta, sendSuccess, slugify } from "../lib/response.js";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth.js";

export const projectsRouter = Router();

function toProjectDto(doc) {
  return {
    id: doc.id || doc._id.toString(),
    code: doc.code || "",
    category: doc.category,
    title: doc.title,
    slug: doc.slug,
    summary: doc.summary,
    level: doc.level,
    tags: doc.tags || [],
    repositoryUrl: doc.repositoryUrl || "",
    guideUrl: doc.guideUrl || "",
    featured: doc.featured,
    status: doc.status,
    createdBy: doc.createdBy ? doc.createdBy.toString() : null,
    createdAt: doc.createdAt,
  };
}

projectsRouter.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const search = String(req.query?.search || "").trim().toLowerCase();
    const statusFilter = String(req.query?.status || "").trim();

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const filtered = store.projects.filter((pr) => {
        if (statusFilter && pr.status !== statusFilter) return false;
        if (search) {
          const text = `${pr.title} ${pr.summary} ${pr.category} ${(pr.tags || []).join(" ")}`.toLowerCase();
          if (!text.includes(search)) return false;
        }
        return true;
      });
      return sendSuccess(res, 200, filtered.map((p) => toProjectDto(p)));
    }

    const isStaff = req.auth && (req.auth.role === "core" || req.auth.role === "admin");
    let filter = { status: { $in: ["active", "completed"] } };
    if (isStaff) {
      filter = statusFilter ? { status: statusFilter } : {};
    } else if (statusFilter && ["active", "completed"].includes(statusFilter)) {
      filter = { status: statusFilter };
    } else if (req.auth) {
      filter = {
        $or: [{ status: { $in: ["active", "completed"] } }, { createdBy: req.auth.userId }],
      };
    }

    const items = await ProjectModel.find(filter).sort({ featured: -1, createdAt: 1 }).lean();
    const matched = search
      ? items.filter((pr) =>
          `${pr.title} ${pr.summary} ${pr.category} ${(pr.tags || []).join(" ")}`
            .toLowerCase()
            .includes(search)
        )
      : items;
    sendSuccess(
      res,
      200,
      matched.map((p) => toProjectDto(p))
    );
  })
);

projectsRouter.get(
  "/:id",
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const found = store.projects.find(
        (p) => p.id === req.params.id || p.slug === req.params.id
      );
      if (!found) throw notFound("Project not found.");
      return sendSuccess(res, 200, toProjectDto(found));
    }

    const project = await ProjectModel.findById(req.params.id).lean();
    if (!project) throw notFound("Project not found.");
    sendSuccess(res, 200, toProjectDto(project));
  })
);

projectsRouter.post(
  "/",
  requireAuth,
  requireRole("member", "core", "admin"),
  asyncHandler(async (req, res) => {
    const title = String(req.body?.title || "").trim();
    const category = String(req.body?.category || "").trim().toUpperCase();
    const summary = String(req.body?.summary || "").trim();
    const isStaff = req.auth.role === "core" || req.auth.role === "admin";

    if (title.length < 2) throw badRequest("Project title must be at least 2 characters.");
    if (!category) throw badRequest("Category is required.");
    if (!summary) throw badRequest("Project summary is required.");

    const baseSlug = slugify(title) || "iot-project";
    const slug = `${baseSlug}-${Date.now().toString(36)}`;
    const requestedStatus = PROJECT_STATUSES.includes(req.body?.status)
      ? req.body.status
      : isStaff
        ? "active"
        : "pending_approval";

    const finalStatus = isStaff ? requestedStatus : "pending_approval";

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const created = {
        id: createLocalId("prj"),
        code: req.body?.code ? String(req.body.code).trim().toUpperCase() : `PRJ-${Date.now().toString(36).slice(-4).toUpperCase()}`,
        category,
        title,
        slug,
        summary,
        level: ["ENTRY-LEVEL", "INTERMEDIATE", "ADVANCED"].includes(req.body?.level)
          ? req.body.level
          : "ENTRY-LEVEL",
        tags: Array.isArray(req.body?.tags)
          ? req.body.tags.map((t) => String(t).trim()).filter(Boolean)
          : [],
        repositoryUrl: req.body?.repositoryUrl ? String(req.body.repositoryUrl).trim() : "",
        guideUrl: req.body?.guideUrl ? String(req.body.guideUrl).trim() : "",
        featured: isStaff ? Boolean(req.body?.featured) : false,
        status: finalStatus,
        createdBy: req.auth.userId,
        createdAt: new Date().toISOString(),
      };
      store.projects.unshift(created);
      writeDevStore(store);
      return sendSuccess(res, 201, toProjectDto(created));
    }

    const created = await ProjectModel.create({
      code: req.body?.code ? String(req.body.code).trim().toUpperCase() : undefined,
      category,
      title,
      slug,
      summary,
      level: ["ENTRY-LEVEL", "INTERMEDIATE", "ADVANCED"].includes(req.body?.level)
        ? req.body.level
        : "ENTRY-LEVEL",
      tags: Array.isArray(req.body?.tags)
        ? req.body.tags.map((t) => String(t).trim()).filter(Boolean)
        : [],
      repositoryUrl: req.body?.repositoryUrl ? String(req.body.repositoryUrl).trim() : undefined,
      guideUrl: req.body?.guideUrl ? String(req.body.guideUrl).trim() : undefined,
      featured: isStaff ? Boolean(req.body?.featured) : false,
      status: finalStatus,
      createdBy: req.auth.userId,
    });

    await recordAuditLog({
      actor: req.auth,
      action: "PROJECT_CREATED",
      targetType: "Project",
      targetId: created._id,
      details: { title: created.title, status: finalStatus },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 201, toProjectDto(created));
  })
);

projectsRouter.patch(
  "/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const project = await ProjectModel.findById(req.params.id);
    if (!project) throw notFound("Project not found.");

    const isStaff = req.auth.role === "core" || req.auth.role === "admin";
    const isOwner = project.createdBy && project.createdBy.toString() === req.auth.userId;
    if (!isStaff && !isOwner) throw forbidden();

    const textFields = ["code", "category", "title", "summary", "repositoryUrl", "guideUrl"];
    for (const field of textFields) {
      if (typeof req.body?.[field] === "string") {
        project[field] = req.body[field].trim();
      }
    }
    if (["ENTRY-LEVEL", "INTERMEDIATE", "ADVANCED"].includes(req.body?.level)) {
      project.level = req.body.level;
    }
    if (isStaff && typeof req.body?.featured === "boolean") {
      project.featured = req.body.featured;
    }
    if (isStaff && PROJECT_STATUSES.includes(req.body?.status)) {
      project.status = req.body.status;
    }

    await project.save();
    sendSuccess(res, 200, toProjectDto(project));
  })
);

projectsRouter.post(
  "/:id/review",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    const decision = String(req.body?.decision || "").trim();
    if (!["active", "completed", "rejected"].includes(decision)) {
      throw badRequest("Decision must be 'active', 'completed', or 'rejected'.");
    }

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const idx = store.projects.findIndex((p) => p.id === req.params.id);
      if (idx < 0) throw notFound("Project not found.");
      store.projects[idx].status = decision;
      store.projects[idx].reviewNote = req.body?.reviewNote
        ? String(req.body.reviewNote).trim()
        : "";
      writeDevStore(store);
      await recordAuditLog({
        actor: req.auth,
        action: "PROJECT_REVIEWED",
        targetType: "Project",
        targetId: req.params.id,
        details: { decision },
        meta: extractRequestMeta(req),
      });
      return sendSuccess(res, 200, toProjectDto(store.projects[idx]));
    }

    const project = await ProjectModel.findById(req.params.id);
    if (!project) throw notFound("Project not found.");

    project.status = decision;
    project.reviewedBy = req.auth.userId;
    project.reviewNote = req.body?.reviewNote ? String(req.body.reviewNote).trim() : undefined;
    await project.save();

    await recordAuditLog({
      actor: req.auth,
      action: "PROJECT_REVIEWED",
      targetType: "Project",
      targetId: project._id,
      details: { decision },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 200, toProjectDto(project));
  })
);

projectsRouter.delete(
  "/:id",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const target = store.projects.find((p) => p.id === req.params.id);
      if (!target) throw notFound("Project not found.");
      store.projects = store.projects.filter((p) => p.id !== req.params.id);
      writeDevStore(store);
      await recordAuditLog({
        actor: req.auth,
        action: "PROJECT_DELETED",
        targetType: "Project",
        targetId: req.params.id,
        details: { title: target.title },
        meta: extractRequestMeta(req),
      });
      return sendSuccess(res, 200, { deletedId: req.params.id });
    }

    const deleted = await ProjectModel.findByIdAndDelete(req.params.id);
    if (!deleted) throw notFound("Project not found.");

    await recordAuditLog({
      actor: req.auth,
      action: "PROJECT_DELETED",
      targetType: "Project",
      targetId: deleted._id,
      details: { title: deleted.title },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 200, { deletedId: req.params.id });
  })
);
