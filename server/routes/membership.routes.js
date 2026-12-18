import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";
import { isDatabaseConnected } from "../db/connection.js";
import {
  MembershipApplicationModel,
  APPLICATION_STATUSES,
} from "../db/models/MembershipApplication.js";
import { UserModel } from "../db/models/User.js";
import { WhitelistedEmailModel } from "../db/models/WhitelistedEmail.js";
import { recordAuditLog } from "../lib/audit.js";
import { verifyEmailActionToken } from "../lib/crypto.js";
import { createLocalId, readDevStore, writeDevStore } from "../lib/devStore.js";
import { DEFAULT_ANNOUNCEMENTS } from "../lib/defaultData.js";
import {
  escapeHtml,
  sendAdminMembershipNotificationEmail,
  sendApplicantApprovedEmail,
} from "../lib/email.js";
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

function resolveApiBaseUrl(req) {
  const forwardedHost = req.headers["x-forwarded-host"];
  const host = (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || req.get("host");
  const forwardedProto = req.headers["x-forwarded-proto"];
  const proto =
    (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto) || req.protocol || "http";
  if (!host) {
    return `http://127.0.0.1:${env.port}/api/v1`;
  }
  return `${proto}://${host}/api/v1`;
}

function renderEmailReviewPage({ statusCode = 200, title, heading, message, tone = "success" }) {
  const badgeBg = tone === "success" ? "#16a34a" : tone === "danger" ? "#dc2626" : "#f3cc30";
  const badgeColor = tone === "warning" ? "#0b1120" : "#ffffff";
  const adminUrl = `${env.appBaseUrl.replace(/\/+$/, "")}/admin`;
  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:32px 16px;background:#f0eee6;font-family:monospace,Arial,sans-serif;color:#0b1120;">
    <main style="max-width:560px;margin:40px auto;background:#faf8f2;border:3px solid #0b1120;box-shadow:6px 6px 0 #0b1120;padding:28px;">
      <div style="display:inline-block;background:${badgeBg};color:${badgeColor};padding:6px 12px;border:2px solid #0b1120;font-weight:bold;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:16px;">
        ${escapeHtml(title)}
      </div>
      <h1 style="margin:0 0 12px 0;font-size:24px;">${escapeHtml(heading)}</h1>
      <p style="margin:0 0 22px 0;line-height:1.6;">${escapeHtml(message)}</p>
      <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#f3cc30;color:#0b1120;text-decoration:none;font-weight:bold;padding:12px 18px;border:2px solid #0b1120;box-shadow:3px 3px 0 #0b1120;">
        OPEN ADMIN CONSOLE
      </a>
    </main>
  </body>
</html>`;
  return { statusCode, html };
}

async function applyMembershipDecision({ id, decision, reviewNote = "", actor = null, meta = {} }) {
  if (!isDatabaseConnected()) {
    const store = readDevStore();
    store.whitelist ||= [];
    const idx = store.applications.findIndex((item) => item.id === id);
    if (idx < 0) throw notFound("Membership application not found.");

    const now = new Date().toISOString();
    store.applications[idx] = {
      ...store.applications[idx],
      status: decision,
      reviewNote,
      reviewedAt: now,
      updatedAt: now,
    };

    if (decision === "approved") {
      const appEmail = store.applications[idx].email;
      const alreadyWhitelisted = store.whitelist.some((entry) => entry.email === appEmail);
      if (!alreadyWhitelisted) {
        store.whitelist.unshift({
          id: createLocalId("wl"),
          email: appEmail,
          source: "application_approval",
          applicationId: id,
          note: `Approved from application (${store.applications[idx].interestCategory})`,
          usedAt: null,
          createdAt: now,
        });
      }
    }

    writeDevStore(store);

    await recordAuditLog({
      actor: actor || { email: env.adminNotificationEmail },
      action: `MEMBERSHIP_${decision.toUpperCase()}`,
      targetType: "MembershipApplication",
      targetId: id,
      details: {
        email: store.applications[idx].email,
        reviewNote,
        via: actor ? "admin_console" : "email_link",
      },
      meta,
    });

    let applicantEmailStatus = null;
    if (decision === "approved") {
      applicantEmailStatus = await sendApplicantApprovedEmail(store.applications[idx]);
    }
    return toApplicationDto(store.applications[idx], { applicantEmailStatus });
  }

  const appDoc = await MembershipApplicationModel.findById(id);
  if (!appDoc) throw notFound("Membership application not found.");

  appDoc.status = decision;
  if (actor?.userId) appDoc.reviewedBy = actor.userId;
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
          ...(actor?.userId ? { addedBy: actor.userId } : {}),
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
    actor: actor || { email: env.adminNotificationEmail },
    action: `MEMBERSHIP_${decision.toUpperCase()}`,
    targetType: "MembershipApplication",
    targetId: appDoc._id,
    details: { email: appDoc.email, reviewNote, via: actor ? "admin_console" : "email_link" },
    meta,
  });

  const dto = toApplicationDto(appDoc);
  let applicantEmailStatus = null;
  if (decision === "approved") {
    applicantEmailStatus = await sendApplicantApprovedEmail(dto);
  }

  return { ...dto, applicantEmailStatus };
}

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
        const dto = { ...store.applications[idx], isUpdate: true };
        const emailStatus = await sendAdminMembershipNotificationEmail(dto, {
          apiBaseUrl: resolveApiBaseUrl(req),
        });
        return sendSuccess(res, 200, { ...dto, emailStatus });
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
      const dto = { ...created, isUpdate: false };
      const emailStatus = await sendAdminMembershipNotificationEmail(dto, {
        apiBaseUrl: resolveApiBaseUrl(req),
      });
      return sendSuccess(res, 201, { ...dto, emailStatus });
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
      const dto = toApplicationDto(existingPending, { isUpdate: true });
      const emailStatus = await sendAdminMembershipNotificationEmail(dto, {
        apiBaseUrl: resolveApiBaseUrl(req),
      });
      return sendSuccess(res, 200, { ...dto, emailStatus });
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

    const dto = toApplicationDto(created, { isUpdate: false });
    const emailStatus = await sendAdminMembershipNotificationEmail(dto, {
      apiBaseUrl: resolveApiBaseUrl(req),
    });
    return sendSuccess(res, 201, { ...dto, emailStatus });
  })
);

// Authenticated member inbox & club announcements
membershipRouter.get(
  "/inbox",
  requireAuth,
  asyncHandler(async (req, res) => {
    const email = req.auth.email;
    let application = null;

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      application = (store.applications || []).find((a) => a.email === email) || null;
      const announcements = store.announcements || DEFAULT_ANNOUNCEMENTS;
      const messages = [
        {
          id: "msg-status",
          title:
            req.auth.role !== "participant"
              ? "Membership Active — IoT Club Member Portal"
              : application
                ? `Application Status: ${application.status.toUpperCase()}`
                : "Portal Account Ready",
          category: "MEMBERSHIP",
          body:
            req.auth.role !== "participant"
              ? `Welcome ${req.auth.fullName}! Your ${req.auth.email} membership is approved and active. You can register for workshops, submit builds, and track attendance here.`
              : "Your account is active as a Participant. Apply via /join or check back once an admin approves your application.",
          createdAt: application?.reviewedAt || application?.createdAt || new Date().toISOString(),
          unread: false,
        },
      ];
      return sendSuccess(res, 200, { announcements, messages });
    }

    const appDoc = await MembershipApplicationModel.findOne({ email }).sort({ createdAt: -1 }).lean();
    const messages = [
      {
        id: "msg-status",
        title:
          req.auth.role !== "participant"
            ? "Membership Active — IoT Club Member Portal"
            : appDoc
              ? `Application Status: ${appDoc.status.toUpperCase()}`
              : "Portal Account Ready",
        category: "MEMBERSHIP",
        body:
          req.auth.role !== "participant"
            ? `Welcome ${req.auth.fullName}! Your ${req.auth.email} membership is approved and active. You can register for workshops, submit builds, and track attendance here.`
            : "Your account is active as a Participant. Apply via /join or check back once an admin approves your application.",
        createdAt: appDoc?.reviewedAt || appDoc?.createdAt || new Date().toISOString(),
        unread: false,
      },
    ];
    return sendSuccess(res, 200, {
      announcements: DEFAULT_ANNOUNCEMENTS,
      messages,
    });
  })
);

// Public signed-link handler: one-click Approve / Reject directly from Admin Gmail
membershipRouter.get("/applications/:id/email-review", async (req, res) => {
  const token = String(req.query?.token || "").trim();
  if (!token) {
    const page = renderEmailReviewPage({
      statusCode: 400,
      title: "Invalid Link",
      heading: "Missing Approval Token",
      message: "This approval link is missing its security signature. Please review applications in the Admin Console.",
      tone: "danger",
    });
    return res.status(page.statusCode).type("html").send(page.html);
  }

  let payload;
  try {
    payload = verifyEmailActionToken(token);
  } catch {
    const page = renderEmailReviewPage({
      statusCode: 401,
      title: "Expired Or Invalid Link",
      heading: "Approval Link Could Not Be Verified",
      message: "This email approval link has expired or was tampered with. Please sign in to the Admin Console to review.",
      tone: "danger",
    });
    return res.status(page.statusCode).type("html").send(page.html);
  }

  if (payload.applicationId !== req.params.id) {
    const page = renderEmailReviewPage({
      statusCode: 400,
      title: "Token Mismatch",
      heading: "Application Mismatch",
      message: "This token does not match the requested membership application.",
      tone: "danger",
    });
    return res.status(page.statusCode).type("html").send(page.html);
  }

  try {
    const updated = await applyMembershipDecision({
      id: req.params.id,
      decision: payload.decision,
      reviewNote: "Reviewed via admin email action link",
      meta: extractRequestMeta(req),
    });
    const isApproved = payload.decision === "approved";
    const mailNote =
      isApproved && updated.applicantEmailStatus?.sent
        ? ` An account setup invitation was also sent to ${updated.email}.`
        : "";
    const page = renderEmailReviewPage({
      statusCode: 200,
      title: isApproved ? "Application Approved" : "Application Rejected",
      heading: `${updated.fullName} — ${isApproved ? "Approved & Whitelisted" : "Rejected"}`,
      message: `${updated.email} has been marked as ${updated.status}.${mailNote}`,
      tone: isApproved ? "success" : "warning",
    });
    return res.status(page.statusCode).type("html").send(page.html);
  } catch (err) {
    const statusCode = err?.statusCode || 404;
    const page = renderEmailReviewPage({
      statusCode,
      title: "Review Failed",
      heading: "Application Not Found",
      message: err?.message || "Could not update this membership application.",
      tone: "danger",
    });
    return res.status(page.statusCode).type("html").send(page.html);
  }
});

// Core / Admin: list applications
membershipRouter.get(
  "/applications",
  requireAuth,
  requireRole("core", "admin"),
  asyncHandler(async (req, res) => {
    const statusFilter = String(req.query?.status || "").trim();

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const items = store.applications.filter(
        (item) => !statusFilter || !APPLICATION_STATUSES.includes(statusFilter) || item.status === statusFilter
      );
      return sendSuccess(res, 200, items.slice(0, 200));
    }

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

    const updated = await applyMembershipDecision({
      id: req.params.id,
      decision,
      reviewNote,
      actor: req.auth,
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 200, updated);
  })
);

// Admin: whitelist management
membershipRouter.get(
  "/whitelist",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      return sendSuccess(res, 200, (store.whitelist || []).slice(0, 200));
    }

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

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      store.whitelist ||= [];
      if (store.whitelist.some((entry) => entry.email === email)) {
        throw conflict("This email is already whitelisted.");
      }
      const created = {
        id: createLocalId("wl"),
        email,
        source: "manual",
        note,
        usedAt: null,
        createdAt: new Date().toISOString(),
      };
      store.whitelist.unshift(created);
      writeDevStore(store);
      return sendSuccess(res, 201, created);
    }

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
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      store.whitelist ||= [];
      const next = store.whitelist.filter((entry) => entry.id !== req.params.id);
      if (next.length === store.whitelist.length) {
        throw notFound("Whitelisted email entry not found.");
      }
      store.whitelist = next;
      writeDevStore(store);
      return sendSuccess(res, 200, { deletedId: req.params.id });
    }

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
