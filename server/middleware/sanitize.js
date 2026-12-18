import { badRequest } from "../lib/errors.js";

function findDangerousKey(value, path = "") {
  if (value === null || typeof value !== "object") {
    return null;
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const found = findDangerousKey(value[i], `${path}[${i}]`);
      if (found) return found;
    }
    return null;
  }

  const record = value;
  for (const key of Object.keys(record)) {
    if (key.startsWith("$") || key.includes(".")) {
      return path ? `${path}.${key}` : key;
    }
    const found = findDangerousKey(record[key], path ? `${path}.${key}` : key);
    if (found) return found;
  }

  return null;
}

export function sanitizeMongoOperators(req, _res, next) {
  const bodyDanger = findDangerousKey(req.body);
  if (bodyDanger) {
    next(badRequest("Invalid characters in request payload", [{ field: bodyDanger }]));
    return;
  }

  const queryDanger = findDangerousKey(req.query);
  if (queryDanger) {
    next(badRequest("Invalid characters in query parameters", [{ field: queryDanger }]));
    return;
  }

  next();
}
