import { Router } from "express";
import { isDatabaseConnected } from "../db/connection.js";
import { EventModel } from "../db/models/Event.js";
import { HomeConfigModel } from "../db/models/HomeConfig.js";
import { ProjectModel } from "../db/models/Project.js";
import { recordAuditLog } from "../lib/audit.js";
import { DEFAULT_HOME_CONFIG } from "../lib/defaultData.js";
import { readDevStore, writeDevStore } from "../lib/devStore.js";
import { asyncHandler, extractRequestMeta, sendSuccess } from "../lib/response.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const homeConfigRouter = Router();

function mergeHomeConfig(doc) {
  if (!doc) return { ...DEFAULT_HOME_CONFIG, updatedAt: null };
  return {
    key: "primary",
    hero: { ...DEFAULT_HOME_CONFIG.hero, ...(doc.hero || {}) },
    about: { ...DEFAULT_HOME_CONFIG.about, ...(doc.about || {}) },
    eventsSection: { ...DEFAULT_HOME_CONFIG.eventsSection, ...(doc.eventsSection || {}) },
    peopleSection: {
      ...DEFAULT_HOME_CONFIG.peopleSection,
      ...(doc.peopleSection || {}),
      people:
        doc.peopleSection?.people?.length > 0
          ? doc.peopleSection.people
          : DEFAULT_HOME_CONFIG.peopleSection.people,
    },
    joinSection: { ...DEFAULT_HOME_CONFIG.joinSection, ...(doc.joinSection || {}) },
    socialLinks:
      doc.socialLinks?.length > 0 ? doc.socialLinks : DEFAULT_HOME_CONFIG.socialLinks,
    footer: { ...DEFAULT_HOME_CONFIG.footer, ...(doc.footer || {}) },
    updatedAt: doc.updatedAt || null,
  };
}

// Public: single bootstrap fetch for portal CMS config + public events + projects
homeConfigRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      return sendSuccess(res, 200, {
        config: store.homeConfig,
        events: store.events,
        projects: store.projects,
      });
    }

    const [configDoc, publicEvents, publicProjects] = await Promise.all([
      HomeConfigModel.findOne({ key: "primary" }).lean(),
      EventModel.find({ isPublic: true, status: { $in: ["published", "completed"] } })
        .sort({ eventGroup: -1, createdAt: 1 })
        .lean(),
      ProjectModel.find({ status: { $in: ["active", "completed"] } })
        .sort({ featured: -1, createdAt: 1 })
        .lean(),
    ]);

    sendSuccess(res, 200, {
      config: mergeHomeConfig(configDoc),
      events: publicEvents.map((ev) => ({
        id: ev._id.toString(),
        slug: ev.slug,
        title: ev.title,
        desc: ev.description,
        day: ev.day,
        month: ev.month,
        eventGroup: ev.eventGroup,
        venue: ev.venue,
        capacity: ev.capacity,
        registeredCount: ev.registeredCount,
        imageKey: ev.imageKey,
        imageUrl: ev.imageUrl || "",
        actionLabel: ev.actionLabel,
        href: ev.externalUrl || "",
        status: ev.status,
      })),
      projects: publicProjects.map((pr) => ({
        id: pr._id.toString(),
        code: pr.code || "",
        category: pr.category,
        title: pr.title,
        slug: pr.slug,
        summary: pr.summary,
        level: pr.level,
        tags: pr.tags || [],
        repositoryUrl: pr.repositoryUrl || "",
        guideUrl: pr.guideUrl || "",
        featured: pr.featured,
        status: pr.status,
      })),
    });
  })
);

// Admin: update Home CMS config & People roster
homeConfigRouter.put(
  "/",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const body = req.body || {};

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const current = store.homeConfig || DEFAULT_HOME_CONFIG;
      const nextPayload = {
        key: "primary",
        hero: { ...DEFAULT_HOME_CONFIG.hero, ...(current.hero || {}), ...(body.hero || {}) },
        about: { ...DEFAULT_HOME_CONFIG.about, ...(current.about || {}), ...(body.about || {}) },
        eventsSection: {
          ...DEFAULT_HOME_CONFIG.eventsSection,
          ...(current.eventsSection || {}),
          ...(body.eventsSection || {}),
        },
        peopleSection: {
          ...DEFAULT_HOME_CONFIG.peopleSection,
          ...(current.peopleSection || {}),
          ...(body.peopleSection || {}),
        },
        joinSection: {
          ...DEFAULT_HOME_CONFIG.joinSection,
          ...(current.joinSection || {}),
          ...(body.joinSection || {}),
        },
        socialLinks: Array.isArray(body.socialLinks)
          ? body.socialLinks
          : current.socialLinks?.length
            ? current.socialLinks
            : DEFAULT_HOME_CONFIG.socialLinks,
        footer: {
          ...DEFAULT_HOME_CONFIG.footer,
          ...(current.footer || {}),
          ...(body.footer || {}),
        },
        updatedAt: new Date().toISOString(),
      };
      store.homeConfig = nextPayload;
      writeDevStore(store);
      await recordAuditLog({
        actor: req.auth,
        action: "HOME_CONFIG_UPDATED",
        targetType: "HomeConfig",
        targetId: "primary",
        meta: extractRequestMeta(req),
      });
      return sendSuccess(res, 200, mergeHomeConfig(nextPayload));
    }

    const current = (await HomeConfigModel.findOne({ key: "primary" }).lean()) || {};

    const nextPayload = {
      key: "primary",
      hero: { ...DEFAULT_HOME_CONFIG.hero, ...(current.hero || {}), ...(body.hero || {}) },
      about: { ...DEFAULT_HOME_CONFIG.about, ...(current.about || {}), ...(body.about || {}) },
      eventsSection: {
        ...DEFAULT_HOME_CONFIG.eventsSection,
        ...(current.eventsSection || {}),
        ...(body.eventsSection || {}),
      },
      peopleSection: {
        ...DEFAULT_HOME_CONFIG.peopleSection,
        ...(current.peopleSection || {}),
        ...(body.peopleSection || {}),
      },
      joinSection: {
        ...DEFAULT_HOME_CONFIG.joinSection,
        ...(current.joinSection || {}),
        ...(body.joinSection || {}),
      },
      socialLinks: Array.isArray(body.socialLinks)
        ? body.socialLinks
        : current.socialLinks?.length
          ? current.socialLinks
          : DEFAULT_HOME_CONFIG.socialLinks,
      footer: { ...DEFAULT_HOME_CONFIG.footer, ...(current.footer || {}), ...(body.footer || {}) },
      updatedBy: req.auth.userId,
    };

    const updated = await HomeConfigModel.findOneAndUpdate(
      { key: "primary" },
      { $set: nextPayload },
      { upsert: true, new: true }
    ).lean();

    await recordAuditLog({
      actor: req.auth,
      action: "HOME_CONFIG_UPDATED",
      targetType: "HomeConfig",
      targetId: updated._id,
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 200, mergeHomeConfig(updated));
  })
);
