const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");

let inMemoryAccessToken = null;
let refreshPromise = null;

export function setAccessToken(token) {
  inMemoryAccessToken = token || null;
}

export function getAccessToken() {
  return inMemoryAccessToken;
}

export class ApiError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function parseJsonSafe(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        setAccessToken(null);
        return null;
      }
      const payload = await parseJsonSafe(res);
      const token = payload?.data?.accessToken || null;
      setAccessToken(token);
      return payload?.data || null;
    } catch {
      setAccessToken(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, headers = {}, skipAuthRetry = false } = options;

  const requestHeaders = { ...headers };
  if (body !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }
  if (inMemoryAccessToken && !requestHeaders.Authorization) {
    requestHeaders.Authorization = `Bearer ${inMemoryAccessToken}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: requestHeaders,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Unable to reach the IoT Club API server.");
  }

  if (res.status === 401 && !skipAuthRetry && path !== "/auth/login" && path !== "/auth/refresh") {
    const refreshed = await refreshAccessToken();
    if (refreshed?.accessToken) {
      return apiRequest(path, { ...options, skipAuthRetry: true });
    }
  }

  const payload = await parseJsonSafe(res);
  if (!res.ok) {
    const errInfo = payload?.error || {};
    const code =
      errInfo.code || (res.status === 404 && !payload ? "BACKEND_UNREACHABLE" : "REQUEST_FAILED");
    throw new ApiError(
      res.status,
      code,
      errInfo.message || `Request failed with status ${res.status}`,
      errInfo.details
    );
  }

  return payload;
}
