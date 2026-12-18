import { verifyAccessToken } from "../lib/crypto.js";
import { forbidden, unauthorized } from "../lib/errors.js";
import { UserModel } from "../db/models/User.js";

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return null;
  }
  return header.slice(7).trim() || null;
}

async function resolveUserFromToken(token) {
  const decoded = verifyAccessToken(token);
  const user = await UserModel.findById(decoded.sub).select("-passwordHash").lean();
  if (!user || user.status !== "active" || user.tokenVersion !== decoded.tv) {
    return null;
  }
  return {
    userId: user._id.toString(),
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    status: user.status,
  };
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      next(unauthorized());
      return;
    }
    const auth = await resolveUserFromToken(token);
    if (!auth) {
      next(unauthorized("Session expired or invalid"));
      return;
    }
    req.auth = auth;
    next();
  } catch {
    next(unauthorized("Invalid or expired access token"));
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (token) {
      req.auth = await resolveUserFromToken(token);
    }
  } catch {
    req.auth = null;
  }
  next();
}

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.auth) {
      next(unauthorized());
      return;
    }
    if (!allowedRoles.includes(req.auth.role)) {
      next(forbidden());
      return;
    }
    next();
  };
}
