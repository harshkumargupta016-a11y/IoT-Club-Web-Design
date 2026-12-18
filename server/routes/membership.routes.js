import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { isDatabaseConnected } from "../db/connection.js";
import {
  MembershipApplicationModel,
  APPLICATION_STATUSES,
} from "../db/models/MembershipApplication.js";
import { UserModel } from "../db/models/User.js";
import { WhitelistedEmailModel } from "../db/models/WhitelistedEmail.js";
import { recordAuditLog } from "../lib/audit.js";
import { createLocalId, readDevStore, writeDevStore } from "../lib/devStore.js";
import { badRequest, conflict, notFound } from "../lib/errors.js";
import { asyncHandler, extractRequestMeta, sendSuccess } from "../lib/response.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

export const membershipRouter = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const applicationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

function toApplicationDto(doc, extra = {}) {
  return {
    id: doc.id || doc._id.toString(),
    fullName: doc.fullName,
    email: doc.email,
    enrollmentNumber: doc.enrollmentNumber || "",
    yearOfStudy: doc.yearOfStudy || 1,
    department: doc.department || "",
    interestCategory: doc.interestCategory,
    interestSubCategory: doc.interestSubCategory,
    statement: doc.statement || "",
    agreedToGuidelines: doc.agreedToGuidelines,
    connectTarget: doc.connectTarget || null,
    status: doc.status,
    reviewNote: doc.reviewNote || "",
    reviewedAt: doc.reviewedAt || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    ...extra,
  };
}

// Public: submit or update pending membership application by primary key (email)
membershipRouter.post(
  "/applications",
  applicationLimiter,
  asyncHandler(async (req, res) => {
    const fullName = String(req.body?.fullName || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const enrollmentNumber = String(req.body?.enrollmentNumber || "")
      .trim()
      .toUpperCase();
    const yearOfStudy = req.body?.yearOfStudy ? Number(req.body.yearOfStudy) : 1;
    const department = String(req.body?.department || "").trim();
    const interestCategory = String(req.body?.interestCategory || "").trim();
    const interestSubCategory = String(req.body?.interestSubCategory || "").trim();
    const statement = String(req.body?.statement || "").trim();
    const agreedToGuidelines = Boolean(req.body?.agreedToGuidelines);
    const connectTarget = req.body?.connectTarget ? String(req.body.connectTarget).trim() : "";

    if (fullName.length < 2) throw badRequest("Please enter at least 2 characters for your name.");
    if (!EMAIL_REGEX.test(email)) throw badRequest("Please enter a valid email address.");
    if (!interestCategory || !interestSubCategory) {
      throw badRequest("Interest track and focus area are required.");
    }
    if (!agreedToGuidelines) {
      throw badRequest("Please agree to follow the lab safety & shared equipment guidelines.");
    }

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const idx = store.applications.findIndex(
        (a) => a.email === email && a.status === "pending"
      );
      const now = new Date().toISOString();
      if (idx >= 0) {
        store.applications[idx] = {
          ...store.applications[idx],
          fullName,
          enrollmentNumber,
          yearOfStudy,
          department,
          interestCategory,
          interestSubCategory,
          statement,
          agreedToGuidelines,
          connectTarget: connectTarget || store.applications[idx].connectTarget,
          updatedAt: now,
        };
        writeDevStore(store);
        return sendSuccess(res, 200, { ...store.applications[idx], isUpdate: true });
      }
      const created = {
        id: createLocalId("app"),
        fullName,
        email,
        enrollmentNumber,
        yearOfStudy,
        department,
        interestCategory,
        interestSubCategory,
        statement,
        agreedToGuidelines,
        connectTarget: connectTarget || null,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      };
      store.applications.unshift(created);
      writeDevStore(store);
      return sendSuccess(res, 201, { ...created, isUpdate: false });
    }

    const existingUser = await UserModel.findOne({ email }).lean();
    if (existingUser && existingUser.role !== "participant") {
      throw conflict("An account with this email is already registered as an IoT Club member.");
    }

    const existingPending = await MembershipApplicationModel.findOne({
      email,
      status: "pending",
    });

    if (existingPending) {
      existingPending.fullName = fullName;
      if (enrollmentNumber) existingPending.enrollmentNumber = enrollmentNumber;
      existingPending.yearOfStudy = yearOfStudy;
      if (department) existingPending.department = department;
      existingPending.interestCategory = interestCategory;
      existingPending.interestSubCategory = interestSubCategory;
      if (statement) existingPending.statement = statement;
      existingPending.agreedToGuidelines = agreedToGuidelines;
      if (connectTarget) existingPending.connectTarget = connectTarget;
      await existingPending.save();
      return sendSuccess(res, 200, toApplicationDto(existingPending, { isUpdate: true }));
    }

    const created = await MembershipApplicationModel.create({
      fullName,
      email,
      enrollmentNumber: enrollmentNumber || undefined,
      yearOfStudy,
      department: department || undefined,
      interestCategory,
      interestSubCategory,
      statement: statement || undefined,
      agreedToGuidelines,
      connectTarget: connectTarget || undefined,
      status: "pending",
    });

    return sendSuccess(res, 201, toApplicationDto(created, { isUpdate: false }));
  })
);

// Core / Admin: list applications
membershipRouter.get(
  "/applications",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    const statusFilter = String(req.query?.status || "").trim();
    const filter = {};
    if (statusFilter && APPLICATION_STATUSES.includes(statusFilter)) {
      filter.status = statusFilter;
    }

    const items = await MembershipApplicationModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    sendSuccess(
      res,
      200,
      items.map((doc) => toApplicationDto(doc))
    );
  })
);

// Admin: approve or reject application (and auto-whitelist approved email)
membershipRouter.post(
  "/applications/:id/review",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const decision = String(req.body?.decision || "").trim();
    const reviewNote = String(req.body?.reviewNote || "").trim();

    if (decision !== "approved" && decision !== "rejected") {
      throw badRequest("Decision must be either 'approved' or 'rejected'.");
    }

    const appDoc = await MembershipApplicationModel.findById(req.params.id);
    if (!appDoc) throw notFound("Membership application not found.");

    appDoc.status = decision;
    appDoc.reviewedBy = req.auth.userId;
    appDoc.reviewedAt = new Date();
    appDoc.reviewNote = reviewNote || undefined;
    await appDoc.save();

    if (decision === "approved") {
      await WhitelistedEmailModel.findOneAndUpdate(
        { email: appDoc.email },
        {
          $setOnInsert: {
            email: appDoc.email,
            source: "application_approval",
            applicationId: appDoc._id,
            addedBy: req.auth.userId,
            note: `Approved from application (${appDoc.interestCategory})`,
          },
        },
        { upsert: true, new: true }
      );
      await UserModel.updateOne(
        { email: appDoc.email, role: "participant" },
        { $set: { role: "member", track: appDoc.interestCategory } }
      );
    }

    await recordAuditLog({
      actor: req.auth,
      action: `MEMBERSHIP_${decision.toUpperCase()}`,
      targetType: "MembershipApplication",
      targetId: appDoc._id,
      details: { email: appDoc.email, reviewNote },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 200, toApplicationDto(appDoc));
  })
);

// Admin: whitelist management
membershipRouter.get(
  "/whitelist",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const entries = await WhitelistedEmailModel.find().sort({ createdAt: -1 }).limit(200).lean();
    sendSuccess(
      res,
      200,
      entries.map((entry) => ({
        id: entry._id.toString(),
        email: entry.email,
        source: entry.source,
        note: entry.note || "",
        usedAt: entry.usedAt || null,
        createdAt: entry.createdAt,
      }))
    );
  })
);

membershipRouter.post(
  "/whitelist",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const note = String(req.body?.note || "").trim();
    if (!EMAIL_REGEX.test(email)) throw badRequest("Please enter a valid email address.");

    const existing = await WhitelistedEmailModel.findOne({ email });
    if (existing) throw conflict("This email is already whitelisted.");

    const created = await WhitelistedEmailModel.create({
      email,
      source: "manual",
      addedBy: req.auth.userId,
      note: note || undefined,
    });

    await recordAuditLog({
      actor: req.auth,
      action: "WHITELIST_ADDED",
      targetType: "WhitelistedEmail",
      targetId: created._id,
      details: { email },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 201, {
      id: created._id.toString(),
      email: created.email,
      source: created.source,
      note: created.note || "",
      usedAt: created.usedAt || null,
      createdAt: created.createdAt,
    });
  })
);

membershipRouter.delete(
  "/whitelist/:id",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const deleted = await WhitelistedEmailModel.findByIdAndDelete(req.params.id);
    if (!deleted) throw notFound("Whitelisted email entry not found.");

    await recordAuditLog({
      actor: req.auth,
      action: "WHITELIST_REMOVED",
      targetType: "WhitelistedEmail",
      targetId: deleted._id,
      details: { email: deleted.email },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 200, { deletedId: req.params.id });
  })
);
