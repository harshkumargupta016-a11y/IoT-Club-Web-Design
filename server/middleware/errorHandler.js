import { AppError } from "../lib/errors.js";

export function errorHandler(err, _req, res, _next) {
  const requestId = res.locals.requestId;

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
        requestId,
      },
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      error: {
        code: "CONFLICT",
        message: "A record with that unique value already exists.",
        requestId,
      },
    });
  }

  if (err?.name === "ValidationError" || err?.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: err.message || "Invalid request input.",
        requestId,
      },
    });
  }

  return res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected server error occurred.",
      requestId,
    },
  });
}
