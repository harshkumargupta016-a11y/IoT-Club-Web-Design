import crypto from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";
import { isDatabaseConnected } from "../db/connection.js";
import { MembershipApplicationModel } from "../db/models/MembershipApplication.js";
import { UserModel } from "../db/models/User.js";
import { UserSessionModel } from "../db/models/UserSession.js";
import { WhitelistedEmailModel } from "../db/models/WhitelistedEmail.js";
import { recordAuditLog } from "../lib/audit.js";
import {
  hashPassword,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken,
} from "../lib/crypto.js";
import { createLocalId, readDevStore, writeDevStore } from "../lib/devStore.js";
import { badRequest, conflict, unauthorized } from "../lib/errors.js";
import { asyncHandler, extractRequestMeta, sendSuccess } from "../lib/response.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REFRESH_COOKIE_NAME = "iot_club_refresh";

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.cookieSecure,
    path: "/api/v1/auth",
    maxAge: env.refreshTokenTtlDays * 24 * 60 * 60 * 1000,
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.cookieSecure,
    path: "/api/v1/auth",
  });
}

function toUserDto(user) {
  return {
    id: user.id || user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    department: user.department || "",
    track: user.track || "",
    bio: user.bio || "",
    skills: Array.isArray(user.skills) ? user.skills : [],
    createdAt: user.createdAt,
  };
}

function issueDevSessionTokens(user, req, res, store, familyId = crypto.randomUUID()) {
  const accessToken = signAccessToken({
    sub: user.id,
    role: user.role,
    tv: user.tokenVersion || 0,
  });
  const refreshToken = signRefreshToken({
    sub: user.id,
    fam: familyId,
    jti: crypto.randomUUID(),
  });
  const meta = extractRequestMeta(req);
  store.sessions ||= [];
  store.sessions.push({
    id: createLocalId("sess"),
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    tokenFamilyId: familyId,
    revokedAt: null,
    replacedByHash: null,
    expiresAt: new Date(Date.now() + env.refreshTokenTtlDays * 24 * 60 * 60 * 1000).toISOString(),
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });
  setRefreshCookie(res, refreshToken);
  return accessToken;
}

async function issueSessionTokens(user, req, res, familyId = crypto.randomUUID()) {
  const accessToken = signAccessToken({
    sub: user._id.toString(),
    role: user.role,
    tv: user.tokenVersion,
  });
  const refreshToken = signRefreshToken({
    sub: user._id.toString(),
    fam: familyId,
    jti: crypto.randomUUID(),
  });
  const meta = extractRequestMeta(req);
  await UserSessionModel.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    tokenFamilyId: familyId,
    expiresAt: new Date(Date.now() + env.refreshTokenTtlDays * 24 * 60 * 60 * 1000),
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });
  setRefreshCookie(res, refreshToken);
  return accessToken;
}

authRouter.post(
  "/register",
  authLimiter,
  asyncHandler(async (req, res) => {
    const fullName = String(req.body?.fullName || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const track = String(req.body?.track || "").trim();
    const department = String(req.body?.department || "").trim();

    if (fullName.length < 2) throw badRequest("Full name must be at least 2 characters.");
    if (!EMAIL_REGEX.test(email)) throw badRequest("Please enter a valid email address.");
    if (password.length < 8) throw badRequest("Password must be at least 8 characters.");

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      if ((store.users || []).some((u) => u.email === email)) {
        throw conflict("An account with this email already exists.");
      }

      const whitelistIdx = (store.whitelist || []).findIndex((w) => w.email === email);
      const approvedApp = (store.applications || []).find(
        (a) => a.email === email && a.status === "approved"
      );
      const isAdminEmail = email === env.bootstrapAdminEmail;
      const assignedRole = isAdminEmail
        ? "admin"
        : whitelistIdx >= 0 || approvedApp
          ? "member"
          : "participant";

      const now = new Date().toISOString();
      const user = {
        id: createLocalId("usr"),
        fullName,
        email,
        passwordHash: await hashPassword(password),
        role: assignedRole,
        status: "active",
        tokenVersion: 0,
        track: track || approvedApp?.interestCategory || "",
        department: department || approvedApp?.department || "",
        bio: "",
        skills: approvedApp?.interestSubCategory ? [approvedApp.interestSubCategory] : [],
        createdAt: now,
      };
      store.users.push(user);

      if (whitelistIdx >= 0 && !store.whitelist[whitelistIdx].usedAt) {
        store.whitelist[whitelistIdx].usedAt = now;
      }

      const accessToken = issueDevSessionTokens(user, req, res, store);
      writeDevStore(store);
      return sendSuccess(res, 201, { accessToken, user: toUserDto(user) });
    }

    const existing = await UserModel.findOne({ email }).lean();
    if (existing) throw conflict("An account with this email already exists.");

    // Approved/whitelisted applicants join directly with member role; others start as participants
    const whitelistEntry = await WhitelistedEmailModel.findOne({ email });
    const approvedApp = whitelistEntry
      ? null
      : await MembershipApplicationModel.findOne({ email, status: "approved" }).lean();
    const assignedRole = whitelistEntry || approvedApp ? "member" : "participant";

    const passwordHash = await hashPassword(password);
    const user = await UserModel.create({
      fullName,
      email,
      passwordHash,
      role: assignedRole,
      status: "active",
      track,
      department,
    });

    if (whitelistEntry && !whitelistEntry.usedAt) {
      whitelistEntry.usedAt = new Date();
      await whitelistEntry.save();
    }

    const accessToken = await issueSessionTokens(user, req, res);
    await recordAuditLog({
      actor: user,
      action: "USER_REGISTERED",
      targetType: "User",
      targetId: user._id,
      details: { role: user.role },
      meta: extractRequestMeta(req),
    });

    sendSuccess(res, 201, { accessToken, user: toUserDto(user) });
  })
);

authRouter.post(
  "/login",
  authLimiter,
  asyncHandler(async (req, res) => {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!EMAIL_REGEX.test(email) || !password) {
      throw badRequest("Email and password are required.");
    }

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      let user = (store.users || []).find((u) => u.email === email);
      if (
        !user &&
        env.bootstrapAdminEmail &&
        env.bootstrapAdminPassword &&
        email === env.bootstrapAdminEmail &&
        password === env.bootstrapAdminPassword
      ) {
        user = {
          id: createLocalId("usr"),
          fullName: env.bootstrapAdminName || "IoT Club Admin",
          email: env.bootstrapAdminEmail,
          passwordHash: await hashPassword(password),
          role: "admin",
          status: "active",
          tokenVersion: 0,
          track: "Hardware",
          department: "School of Instrumentation",
          bio: "",
          skills: [],
          createdAt: new Date().toISOString(),
        };
        store.users.push(user);
      }
      if (!user || !(await verifyPassword(password, user.passwordHash))) {
        throw unauthorized("Invalid email or password.");
      }
      if (user.status !== "active") {
        throw unauthorized("Your account is currently suspended.");
      }
      const accessToken = issueDevSessionTokens(user, req, res, store);
      writeDevStore(store);
      return sendSuccess(res, 200, { accessToken, user: toUserDto(user) });
    }

    const user = await UserModel.findOne({ email });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw unauthorized("Invalid email or password.");
    }
    if (user.status !== "active") {
      throw unauthorized("Your account is currently suspended.");
    }

    const accessToken = await issueSessionTokens(user, req, res);
    sendSuccess(res, 200, { accessToken, user: toUserDto(user) });
  })
);

authRouter.post(
  "/refresh",
  authLimiter,
  asyncHandler(async (req, res) => {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawToken) throw unauthorized("Missing refresh session.");

    let decoded;
    try {
      decoded = verifyRefreshToken(rawToken);
    } catch {
      clearRefreshCookie(res);
      throw unauthorized("Invalid refresh session.");
    }

    const tokenHash = hashToken(rawToken);
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const session = (store.sessions || []).find((s) => s.tokenHash === tokenHash);
      if (!session || session.revokedAt || new Date(session.expiresAt) <= new Date()) {
        clearRefreshCookie(res);
        throw unauthorized("Refresh session revoked or expired.");
      }
      const user = (store.users || []).find((u) => u.id === session.userId);
      if (!user || user.status !== "active") {
        clearRefreshCookie(res);
        throw unauthorized("User account inactive.");
      }
      session.revokedAt = new Date().toISOString();
      const accessToken = issueDevSessionTokens(user, req, res, store, session.tokenFamilyId);
      session.replacedByHash = store.sessions[store.sessions.length - 1].tokenHash;
      writeDevStore(store);
      return sendSuccess(res, 200, { accessToken, user: toUserDto(user) });
    }

    const session = await UserSessionModel.findOne({ tokenHash });
    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      if (session?.tokenFamilyId) {
        await UserSessionModel.updateMany(
          { tokenFamilyId: session.tokenFamilyId, revokedAt: { $exists: false } },
          { $set: { revokedAt: new Date() } }
        );
      }
      clearRefreshCookie(res);
      throw unauthorized("Refresh session revoked or expired.");
    }

    const user = await UserModel.findById(decoded.sub);
    if (!user || user.status !== "active") {
      clearRefreshCookie(res);
      throw unauthorized("User account inactive.");
    }

    const nextRefreshToken = signRefreshToken({
      sub: user._id.toString(),
      fam: session.tokenFamilyId,
      jti: crypto.randomUUID(),
    });
    const nextHash = hashToken(nextRefreshToken);
    const meta = extractRequestMeta(req);

    session.revokedAt = new Date();
    session.replacedByHash = nextHash;
    await session.save();

    await UserSessionModel.create({
      userId: user._id,
      tokenHash: nextHash,
      tokenFamilyId: session.tokenFamilyId,
      expiresAt: new Date(Date.now() + env.refreshTokenTtlDays * 24 * 60 * 60 * 1000),
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    const accessToken = signAccessToken({
      sub: user._id.toString(),
      role: user.role,
      tv: user.tokenVersion,
    });
    setRefreshCookie(res, nextRefreshToken);

    sendSuccess(res, 200, { accessToken, user: toUserDto(user) });
  })
);

authRouter.post(
  "/logout",
  asyncHandler(async (req, res) => {
    const rawToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawToken) {
      if (!isDatabaseConnected()) {
        const store = readDevStore();
        const targetHash = hashToken(rawToken);
        const session = (store.sessions || []).find(
          (s) => s.tokenHash === targetHash && !s.revokedAt
        );
        if (session) {
          session.revokedAt = new Date().toISOString();
          writeDevStore(store);
        }
      } else {
        await UserSessionModel.updateOne(
          { tokenHash: hashToken(rawToken), revokedAt: { $exists: false } },
          { $set: { revokedAt: new Date() } }
        );
      }
    }
    clearRefreshCookie(res);
    sendSuccess(res, 200, { loggedOut: true });
  })
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const user = (store.users || []).find((u) => u.id === req.auth.userId);
      if (!user) throw unauthorized("User not found.");
      return sendSuccess(res, 200, toUserDto(user));
    }

    const user = await UserModel.findById(req.auth.userId);
    if (!user) throw unauthorized("User not found.");
    sendSuccess(res, 200, toUserDto(user));
  })
);

authRouter.patch(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const cleanSkills = Array.isArray(req.body?.skills)
      ? req.body.skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 20)
      : null;

    if (!isDatabaseConnected()) {
      const store = readDevStore();
      const idx = (store.users || []).findIndex((u) => u.id === req.auth.userId);
      if (idx < 0) throw unauthorized("User not found.");
      const user = store.users[idx];
      if (typeof req.body?.fullName === "string" && req.body.fullName.trim().length >= 2) {
        user.fullName = req.body.fullName.trim();
      }
      if (typeof req.body?.department === "string") user.department = req.body.department.trim();
      if (typeof req.body?.track === "string") user.track = req.body.track.trim();
      if (typeof req.body?.bio === "string") user.bio = req.body.bio.trim();
      if (cleanSkills) user.skills = cleanSkills;
      writeDevStore(store);
      return sendSuccess(res, 200, toUserDto(user));
    }

    const user = await UserModel.findById(req.auth.userId);
    if (!user) throw unauthorized("User not found.");

    if (typeof req.body?.fullName === "string" && req.body.fullName.trim().length >= 2) {
      user.fullName = req.body.fullName.trim();
    }
    if (typeof req.body?.department === "string") user.department = req.body.department.trim();
    if (typeof req.body?.track === "string") user.track = req.body.track.trim();
    if (typeof req.body?.bio === "string") user.bio = req.body.bio.trim();
    if (cleanSkills) user.skills = cleanSkills;

    await user.save();
    sendSuccess(res, 200, toUserDto(user));
  })
);
