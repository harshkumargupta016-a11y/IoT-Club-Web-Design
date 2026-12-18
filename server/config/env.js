import dotenv from "dotenv";

dotenv.config();

function parseCorsOrigins(rawValue) {
  const raw = rawValue || "http://localhost:5173,http://127.0.0.1:5173";
  return raw
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

const nodeEnv = process.env.NODE_ENV || "development";
const isProd = nodeEnv === "production";

const accessSecret =
  process.env.JWT_ACCESS_SECRET ||
  (isProd ? "" : "dev-access-secret-replace-with-32-chars-minimum");
const refreshSecret =
  process.env.JWT_REFRESH_SECRET ||
  (isProd ? "" : "dev-refresh-secret-replace-with-32-chars-minimum");

if (isProd && (!accessSecret || accessSecret.length < 32)) {
  throw new Error("JWT_ACCESS_SECRET (32+ chars) is required in production.");
}

if (isProd && (!refreshSecret || refreshSecret.length < 32)) {
  throw new Error("JWT_REFRESH_SECRET (32+ chars) is required in production.");
}

export const env = {
  nodeEnv,
  isProd,
  port: Number.parseInt(process.env.PORT || "4000", 10),
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/iot_club",
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGINS),
  appBaseUrl: process.env.APP_BASE_URL || "http://127.0.0.1:5173",
  jwtAccessSecret: accessSecret,
  jwtRefreshSecret: refreshSecret,
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || "15m",
  refreshTokenTtlDays: Number.parseInt(process.env.REFRESH_TOKEN_TTL_DAYS || "14", 10),
  cookieSecure: isProd || process.env.COOKIE_SECURE === "true",
  bootstrapAdminEmail: (
    process.env.BOOTSTRAP_ADMIN_EMAIL || "harsh.kumargupta016@gmail.com"
  )
    .trim()
    .toLowerCase(),
  bootstrapAdminName: (process.env.BOOTSTRAP_ADMIN_NAME || "IoT Club Admin").trim(),
  bootstrapAdminPassword: process.env.BOOTSTRAP_ADMIN_PASSWORD || "",
  adminNotificationEmail: (
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    process.env.BOOTSTRAP_ADMIN_EMAIL ||
    "harsh.kumargupta016@gmail.com"
  )
    .trim()
    .toLowerCase(),
  emailEnabled: process.env.EMAIL_ENABLED !== "false",
  smtpHost: (process.env.SMTP_HOST || "smtp.gmail.com").trim(),
  smtpPort: Number.parseInt(process.env.SMTP_PORT || "465", 10),
  smtpUser: (process.env.SMTP_USER || "").trim().toLowerCase(),
  smtpPass: (process.env.SMTP_PASS || "").trim(),
  brevoApiKey: (process.env.BREVO_API_KEY || "").trim(),
  emailFromAddress: (
    process.env.EMAIL_FROM_ADDRESS ||
    process.env.SMTP_USER ||
    "harsh.kumargupta016@gmail.com"
  ).trim(),
  emailFromName: (process.env.EMAIL_FROM_NAME || "IoT Club").trim(),
};
