import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const SCRYPT_KEY_LEN = 64;

/**
 * Hash a password using Node's native scrypt with random per-password 16-byte salt.
 */
export function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");
    crypto.scrypt(password, salt, SCRYPT_KEY_LEN, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(`${salt}:${derivedKey.toString("hex")}`);
    });
  });
}

/**
 * Verify a password against stored `salt:hash` using timingSafeEqual.
 */
export function verifyPassword(password, storedHash) {
  return new Promise((resolve, reject) => {
    const [salt, hexKey] = String(storedHash || "").split(":");
    if (!salt || !hexKey) {
      resolve(false);
      return;
    }
    const keyBuf = Buffer.from(hexKey, "hex");
    crypto.scrypt(password, salt, keyBuf.length, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      if (derivedKey.length !== keyBuf.length) {
        resolve(false);
        return;
      }
      resolve(crypto.timingSafeEqual(derivedKey, keyBuf));
    });
  });
}

export function hashToken(rawToken) {
  return crypto.createHash("sha256").update(String(rawToken)).digest("hex");
}

export function signAccessToken(payload) {
  return jwt.sign(payload, env.jwtAccessSecret, { expiresIn: env.accessTokenTtl });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret);
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: `${env.refreshTokenTtlDays}d`,
  });
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwtRefreshSecret);
}

const EMAIL_ACTION_PURPOSE = "membership_email_review";

export function signEmailActionToken({ applicationId, decision }) {
  return jwt.sign(
    {
      purpose: EMAIL_ACTION_PURPOSE,
      applicationId: String(applicationId),
      decision,
    },
    env.jwtAccessSecret,
    { expiresIn: "7d" }
  );
}

export function verifyEmailActionToken(token) {
  const payload = jwt.verify(token, env.jwtAccessSecret);
  if (
    !payload ||
    typeof payload !== "object" ||
    payload.purpose !== EMAIL_ACTION_PURPOSE ||
    !payload.applicationId ||
    (payload.decision !== "approved" && payload.decision !== "rejected")
  ) {
    throw new Error("Invalid email action token.");
  }
  return payload;
}
