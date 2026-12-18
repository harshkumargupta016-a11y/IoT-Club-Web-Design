import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { isDatabaseConnected } from "../db/connection.js";
import {
  EventModel,
  EVENT_CATEGORIES,
  EVENT_MODES,
  EVENT_STATUSES,
  EVENT_TYPES,
} from "../db/models/Event.js";
import { EventRegistrationModel } from "../db/models/EventRegistration.js";
import { recordAuditLog } from "../lib/audit.js";
import { createLocalId, readDevStore, writeDevStore } from "../lib/devStore.js";
import { badRequest, conflict, notFound } from "../lib/errors.js";
import { asyncHandler, extractRequestMeta, sendSuccess, slugify } from "../lib/response.js";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth.js";

export const eventsRouter = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const rsvpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

function toEventDto(doc) {
  return {
    id: doc.id || doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    desc: doc.description,
    description: doc.description,
    type: doc.type || "workshop",
    mode: doc.mode || "in_person",
    day: doc.day,
    month: doc.month,
    eventGroup: doc.eventGroup,
    venue: doc.venue || "",
    capacity: doc.capacity,
    registeredCount: doc.registeredCount || 0,
    imageKey: doc.imageKey,
    imageUrl: doc.imageUrl || "",
    actionLabel: doc.actionLabel,
    href: doc.externalUrl || "",
    status: doc.status,
    isPublic: doc.isPublic,
    createdAt: doc.createdAt,
  };
}

eventsRouter.get(
  "/",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const search = String(req.query?.search || "").trim().toLowerCase();
    const typeFilter = String(req.query?.type || "").trim();

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const filtered = store.events.filter((ev) => {
        if (typeFilter && ev.type !== typeFilter) return false;
        if (search) {
          const text = `${ev.title} ${ev.description} ${ev.venue || ""}`.toLowerCase();
          if (!text.includes(search)) return false;
        }
        return true;
      });
      return sendSuccess(res, 200, filtered.map((ev) => toEventDto(ev)));
    }

    const isStaff = req.auth && (req.auth.role === "core" || req.auth.role === "admin");
    const filter = isStaff ? {} : { isPublic: true, status: { $in: ["published", "completed"] } };
    if (typeFilter && EVENT_TYPES.includes(typeFilter)) {
      filter.type = typeFilter;
    }
    const events = await EventModel.find(filter).sort({ eventGroup: -1, createdAt: 1 }).lean();
    const items = search
      ? events.filter((ev) =>
          `${ev.title} ${ev.description} ${ev.venue || ""}`.toLowerCase().includes(search)
        )
      : events;
    sendSuccess(
      res,
      200,
      items.map((ev) => toEventDto(ev))
    );
  })
);

eventsRouter.get(
  "/my/registrations",
  requireAuth,
  asyncHandler(async (req, res) => {
    const email = req.auth.email;
    const userId = req.auth.userId;

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const eventsById = new Map(store.events.map((ev) => [ev.id, ev]));
      const mine = (store.registrations || [])
        .filter((r) => r.email === email && r.status !== "cancelled")
        .map((r) => {
          const ev = eventsById.get(r.eventId);
          return {
            ...r,
            event: ev ? toEventDto(ev) : null,
            attendanceStatus: ev?.status === "completed" ? "attended" : "upcoming",
          };
        });
      return sendSuccess(res, 200, mine);
    }

    const regs = await EventRegistrationModel.find({
      $or: [{ userId }, { email }],
      status: { $ne: "cancelled" },
    })
      .sort({ createdAt: -1 })
      .populate("eventId")
      .lean();

    const mapped = regs.map((r) => {
      const ev = r.eventId && typeof r.eventId === "object" ? r.eventId : null;
      return {
        id: r._id.toString(),
        eventId: ev ? ev._id.toString() : String(r.eventId),
        eventTitle: ev?.title || "IoT Club Event",
        fullName: r.fullName,
        email: r.email,
        status: r.status,
        notes: r.notes || "",
        createdAt: r.createdAt,
        event: ev ? toEventDto(ev) : null,
        attendanceStatus: ev?.status === "completed" ? "attended" : "upcoming",
      };
    });

    sendSuccess(res, 200, mapped);
  })
);

eventsRouter.get(
  "/:id",
  optionalAuth,
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const found = store.events.find(
        (ev) => ev.id === req.params.id || ev.slug === req.params.id
      );
      if (!found) throw notFound("Event not found.");
      return sendSuccess(res, 200, toEventDto(found));
    }

    const ev = await EventModel.findById(req.params.id).lean();
    if (!ev) throw notFound("Event not found.");
    sendSuccess(res, 200, toEventDto(ev));
  })
);

eventsRouter.post(
  "/",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    const title = String(req.body?.title || "").trim();
    const description = String(req.body?.description || req.body?.desc || "").trim();
    const day = String(req.body?.day || "").trim();
    const month = String(req.body?.month || "").trim().toUpperCase();
    const eventGroup = EVENT_CATEGORIES.includes(req.body?.eventGroup)
      ? req.body.eventGroup
      : "upcoming";
    const status = EVENT_STATUSES.includes(req.body?.status) ? req.body.status : "published";

    if (title.length < 2) throw badRequest("Event title must be at least 2 characters.");
    if (!description) throw badRequest("Event description is required.");
    if (!day || !month) throw badRequest("Day and month are required.");

    const baseSlug = slugify(title) || "iot-event";
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const created = {
        id: createLocalId("ev"),
        title,
        slug,
        description,
        type: EVENT_TYPES.includes(req.body?.type) ? req.body.type : "workshop",
        mode: EVENT_MODES.includes(req.body?.mode) ? req.body.mode : "in_person",
        day,
        month,
        eventGroup,
        venue: req.body?.venue ? String(req.body.venue).trim() : "SOI IoT Lab, DAVV",
        capacity: req.body?.capacity ? Number(req.body.capacity) : null,
        registeredCount: 0,
        imageKey: String(req.body?.imageKey || "event_photo_1").trim(),
        imageUrl: req.body?.imageUrl ? String(req.body.imageUrl).trim() : "",
        actionLabel: String(
          req.body?.actionLabel || (eventGroup === "upcoming" ? "Register" : "View")
        ).trim(),
        externalUrl: req.body?.externalUrl ? String(req.body.externalUrl).trim() : "",
        status,
        isPublic: req.body?.isPublic !== undefined ? Boolean(req.body.isPublic) : true,
        createdAt: new Date().toISOString(),
      };
      store.events.unshift(created);
      writeDevStore(store);
      await recordAuditLog({
        actor: req.auth,
        action: "EVENT_CREATED",
        targetType: "Event",
        targetId: created.id,
        details: { title: created.title, eventGroup },
        meta: extractRequestMeta(req),
      });
      return sendSuccess(res, 201, toEventDto(created));
    }

    const created = await EventModel.create({
      title,
      slug,
      description,
      type: EVENT_TYPES.includes(req.body?.type) ? req.body.type : "workshop",
      mode: EVENT_MODES.includes(req.body?.mode) ? req.body.mode : "in_person",
      day,
      month,
      eventGroup,
      venue: req.body?.venue ? String(req.body.venue).trim() : "SOI IoT Lab, DAVV",
      capacity: req.body?.capacity ? Number(req.body.capacity) : null,
      imageKey: String(req.body?.imageKey || "event_photo_1").trim(),
      imageUrl: req.body?.imageUrl ? String(req.body.imageUrl).trim() : undefined,
      actionLabel: String(
        req.body?.actionLabel || (eventGroup === "upcoming" ? "Register" : "View")
      ).trim(),
      externalUrl: req.body?.externalUrl ? String(req.body.externalUrl).trim() : undefined,
      status,
      isPublic: req.body?.isPublic !== undefined ? Boolean(req.body.isPublic) : true,
      createdBy: req.auth.userId,
    });

    await recordAuditLog({
      actor: req.auth,
      action: "EVENT_CREATED",
      targetType: "Event",
      targetId: created._id,
      details: { title: created.title, eventGroup },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 201, toEventDto(created));
  })
);

eventsRouter.patch(
  "/:id",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    const ev = await EventModel.findById(req.params.id);
    if (!ev) throw notFound("Event not found.");

    const editable = [
      "title",
      "description",
      "day",
      "month",
      "venue",
      "imageKey",
      "imageUrl",
      "actionLabel",
      "externalUrl",
    ];
    for (const key of editable) {
      if (typeof req.body?.[key] === "string") {
        ev[key] = req.body[key].trim();
      }
    }
    if (typeof req.body?.desc === "string") ev.description = req.body.desc.trim();
    if (EVENT_CATEGORIES.includes(req.body?.eventGroup)) ev.eventGroup = req.body.eventGroup;
    if (EVENT_STATUSES.includes(req.body?.status)) ev.status = req.body.status;
    if (req.body?.capacity !== undefined) {
      ev.capacity = req.body.capacity ? Number(req.body.capacity) : null;
    }

    await ev.save();
    await recordAuditLog({
      actor: req.auth,
      action: "EVENT_UPDATED",
      targetType: "Event",
      targetId: ev._id,
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 200, toEventDto(ev));
  })
);

eventsRouter.delete(
  "/:id",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const target = store.events.find((e) => e.id === req.params.id);
      if (!target) throw notFound("Event not found.");
      store.events = store.events.filter((e) => e.id !== req.params.id);
      store.registrations = store.registrations.filter((r) => r.eventId !== req.params.id);
      writeDevStore(store);
      await recordAuditLog({
        actor: req.auth,
        action: "EVENT_DELETED",
        targetType: "Event",
        targetId: req.params.id,
        details: { title: target.title },
        meta: extractRequestMeta(req),
      });
      return sendSuccess(res, 200, { deletedId: req.params.id });
    }

    const deleted = await EventModel.findByIdAndDelete(req.params.id);
    if (!deleted) throw notFound("Event not found.");

    await EventRegistrationModel.deleteMany({ eventId: deleted._id });
    await recordAuditLog({
      actor: req.auth,
      action: "EVENT_DELETED",
      targetType: "Event",
      targetId: deleted._id,
      details: { title: deleted.title },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 200, { deletedId: req.params.id });
  })
);

// Public or Authenticated event participation / RSVP
eventsRouter.post(
  "/:id/participate",
  rsvpLimiter,
  optionalAuth,
  asyncHandler(async (req, res) => {
    const fullName = String(req.body?.fullName || req.auth?.fullName || "").trim();
    const email = String(req.body?.email || req.auth?.email || "").trim().toLowerCase();
    const notes = String(req.body?.notes || "").trim();

    if (fullName.length < 2) throw badRequest("Full name is required.");
    if (!EMAIL_REGEX.test(email)) throw badRequest("Please enter a valid email address.");

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const ev = store.events.find((e) => e.id === req.params.id && e.status === "published");
      if (!ev) throw notFound("Active event not found.");
      const dup = store.registrations.find(
        (r) => r.eventId === ev.id && r.email === email && r.status !== "cancelled"
      );
      if (dup) throw conflict("This email is already registered for this event.");
      const reg = {
        id: createLocalId("reg"),
        eventId: ev.id,
        eventTitle: ev.title,
        fullName,
        email,
        status: "confirmed",
        notes,
        createdAt: new Date().toISOString(),
      };
      ev.registeredCount = (ev.registeredCount || 0) + 1;
      store.registrations.push(reg);
      writeDevStore(store);
      return sendSuccess(res, 201, reg);
    }

    const ev = await EventModel.findById(req.params.id);
    if (!ev || !ev.isPublic || ev.status !== "published") {
      throw notFound("Active event not found.");
    }

    const existing = await EventRegistrationModel.findOne({
      eventId: ev._id,
      email,
      status: { $in: ["confirmed", "waitlisted"] },
    }).lean();
    if (existing) throw conflict("This email is already registered for this event.");

    const atCapacity = ev.capacity !== null && ev.registeredCount >= ev.capacity;
    const regStatus = atCapacity ? "waitlisted" : "confirmed";

    const registration = await EventRegistrationModel.create({
      eventId: ev._id,
      userId: req.auth?.userId || undefined,
      fullName,
      email,
      status: regStatus,
      notes: notes || undefined,
    });

    if (regStatus === "confirmed") {
      await EventModel.updateOne({ _id: ev._id }, { $inc: { registeredCount: 1 } });
    }

    sendSuccess(res, 201, {
      id: registration._id.toString(),
      eventId: ev._id.toString(),
      eventTitle: ev.title,
      fullName: registration.fullName,
      email: registration.email,
      status: registration.status,
      createdAt: registration.createdAt,
    });
  })
);

eventsRouter.delete(
  "/:id/participate",
  requireAuth,
  asyncHandler(async (req, res) => {
    const email = req.auth.email;

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const idx = (store.registrations || []).findIndex(
        (r) => r.eventId === req.params.id && r.email === email && r.status !== "cancelled"
      );
      if (idx < 0) throw notFound("Event registration not found.");
      const prevStatus = store.registrations[idx].status;
      store.registrations[idx].status = "cancelled";
      if (prevStatus === "confirmed") {
        const ev = store.events.find((e) => e.id === req.params.id);
        if (ev && ev.registeredCount > 0) ev.registeredCount -= 1;
      }
      writeDevStore(store);
      return sendSuccess(res, 200, { cancelledEventId: req.params.id });
    }

    const reg = await EventRegistrationModel.findOne({
      eventId: req.params.id,
      email,
      status: { $in: ["confirmed", "waitlisted"] },
    });
    if (!reg) throw notFound("Event registration not found.");

    const wasConfirmed = reg.status === "confirmed";
    reg.status = "cancelled";
    await reg.save();
    if (wasConfirmed) {
      await EventModel.updateOne(
        { _id: reg.eventId, registeredCount: { $gt: 0 } },
        { $inc: { registeredCount: -1 } }
      );
    }

    sendSuccess(res, 200, { cancelledEventId: req.params.id });
  })
);

eventsRouter.get(
  "/:id/registrations",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const regs = (store.registrations || []).filter((r) => r.eventId === req.params.id);
      return sendSuccess(res, 200, regs);
    }

    const regs = await EventRegistrationModel.find({ eventId: req.params.id })
      .sort({ createdAt: -1 })
      .lean();

    sendSuccess(
      res,
      200,
      regs.map((r) => ({
        id: r._id.toString(),
        fullName: r.fullName,
        email: r.email,
        status: r.status,
        notes: r.notes || "",
        createdAt: r.createdAt,
      }))
    );
  })
);
