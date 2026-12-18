export function sendSuccess(res, statusCode, data, pagination = undefined) {
  const meta = {
    requestId: res.locals.requestId,
    ...(pagination ? { pagination } : {}),
  };
  return res.status(statusCode).json({
    success: true,
    data,
    meta,
  });
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function extractRequestMeta(req) {
  return {
    ipAddress: req.ip || req.socket?.remoteAddress || "unknown",
    userAgent: typeof req.headers["user-agent"] === "string" ? req.headers["user-agent"] : "",
  };
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}
