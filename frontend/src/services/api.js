const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const TOKEN_KEY = "hale_auth_token";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // localStorage unavailable (private browsing) — auth just won't persist
    // across reloads for this session, which is a reasonable degradation.
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // See setToken — safe to ignore.
  }
}

/** Thrown on any non-2xx response. Carries the backend's message/details. */
export class ApiRequestError extends Error {
  constructor(status, message, details, payload) {
    super(message);
    this.status = status;
    this.details = details;
    this.requires2fa = Boolean(payload?.requires2fa);
    this.payload = payload ?? null;
  }
}

/** Fired when the server rejects our saved session (expired, revoked, disabled). */
export const AUTH_EXPIRED_EVENT = "ic:auth-expired";
function sessionRejected(path, sentToken) {
  if (!sentToken || path.startsWith("/auth/login")) return;
  clearToken();
  try {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  } catch {
    // Not in a browser — nothing to notify.
  }
}

/**
 * Thin fetch wrapper for the IC Electricals API. Attaches the auth token (unless
 * `auth: false` is passed), sends/parses JSON, and throws ApiRequestError
 * with the backend's message/details on failure so callers can show
 * field-level validation errors where useful.
 */
export const IS_DEMO = import.meta.env.VITE_DEMO === "true";

export async function apiFetch(path, { method = "GET", body, auth = true, headers = {} } = {}) {
  if (import.meta.env.VITE_DEMO === "true") {
    // Demo build (e.g. GitHub Pages preview): no server — answer from the
    // in-browser demo backend. Loaded lazily so normal builds never ship it.
    const { demoFetch } = await import("../demo/demoApi.js");
    const demoToken = auth ? getToken() : null;
    try {
      return await demoFetch(path, { method, body, token: demoToken });
    } catch (err) {
      if (err.status === 401) sessionRejected(path, demoToken);
      throw new ApiRequestError(err.status || 500, err.message, undefined, err.payload);
    }
  }

  const requestHeaders = { "Content-Type": "application/json", ...headers };

  const sentToken = auth ? getToken() : null;
  if (sentToken) requestHeaders.Authorization = `Bearer ${sentToken}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiRequestError(0, "Couldn't reach the server. Check your connection and try again.");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // No/invalid JSON body (e.g. a 204) — fall through with payload = null.
  }

  if (!response.ok) {
    if (response.status === 401) sessionRejected(path, sentToken);
    throw new ApiRequestError(
      response.status,
      payload?.message || "Something went wrong.",
      payload?.details,
      payload
    );
  }

  return payload;
}

export const api = {
  get: (path, options) => apiFetch(path, { ...options, method: "GET" }),
  post: (path, body, options) => apiFetch(path, { ...options, method: "POST", body }),
  put: (path, body, options) => apiFetch(path, { ...options, method: "PUT", body }),
  patch: (path, body, options) => apiFetch(path, { ...options, method: "PATCH", body }),
  delete: (path, options) => apiFetch(path, { ...options, method: "DELETE" }),
};
