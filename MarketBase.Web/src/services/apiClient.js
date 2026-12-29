import { auth } from "../firebase";

/*
 * This file provides a single API client used by all frontend services.
 * It attaches a Firebase Bearer token when available and parses API responses consistently.
 */

// This constant defines the API base URL with a local development fallback.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://localhost:7178";

/*
 * This function parses an API response and returns JSON when a response body exists.
 * It throws an Error with the most meaningful message extracted from the response payload.
 */
export const handleResponse = async (response, defaultErrorMessage) => {
  if (!response.ok) {
    const responseText = await response.text();
    const trimmedText = (responseText || "").trim();

    const fallbackErrorMessage = defaultErrorMessage || "אירעה שגיאה.";
    let resolvedErrorMessage = fallbackErrorMessage;

    try {
      const parsed = trimmedText ? JSON.parse(trimmedText) : null;

      // Prefer explicit backend error/message fields when present.
      if (parsed?.error || parsed?.message) {
        resolvedErrorMessage = parsed.error || parsed.message;
      } else if (parsed?.errors && typeof parsed.errors === "object") {
        // Handles ASP.NET Core validation errors format: { errors: { Field: ["msg"] } }
        const firstKey = Object.keys(parsed.errors)[0];
        const firstValue = parsed.errors[firstKey];

        if (Array.isArray(firstValue) && firstValue.length > 0) {
          resolvedErrorMessage = firstValue[0];
        } else if (typeof firstValue === "string" && firstValue.trim().length > 0) {
          resolvedErrorMessage = firstValue;
        }
      } else if (trimmedText) {
        resolvedErrorMessage = trimmedText;
      }
    } catch {
      // If the response isn't JSON, use raw text when it's meaningful.
      if (trimmedText) {
        resolvedErrorMessage = trimmedText;
      }
    }

    throw new Error(resolvedErrorMessage);
  }

  // No content.
  if (response.status === 204) {
    return null;
  }

  // Read the body once and parse when it exists.
  const responseText = await response.text();
  const trimmedText = (responseText || "").trim();
  return trimmedText ? JSON.parse(trimmedText) : null;
};

/*
 * This function normalizes query params and returns a URL query string.
 * It removes empty values and common JS placeholders, and returns "" when no params remain.
 */
const buildQuerySuffix = (queryParams) => {
  if (!queryParams) {
    return "";
  }

  const normalized = new URLSearchParams();

  const entries =
    queryParams instanceof URLSearchParams
      ? queryParams.entries()
      : Object.entries(queryParams);

  for (const [key, value] of entries) {
    const stringValue = value === null || value === undefined ? "" : String(value);
    const trimmedValue = stringValue.trim();

    if (!trimmedValue || trimmedValue === "null" || trimmedValue === "undefined") {
      continue;
    }

    normalized.set(key, trimmedValue);
  }

  const queryString = normalized.toString();
  return queryString ? `?${queryString}` : "";
};

/*
 * This function performs an HTTP request to the backend API.
 * It includes a Firebase Bearer token when a user is authenticated or when a token override is provided.
 */
export const apiFetch = async (path, options = {}) => {
  const { idToken: tokenOverride, requireAuth = false, params, ...fetchOptions } = options;

  const currentFirebaseUser = auth.currentUser;
  let idToken = tokenOverride ?? null;

  // This block resolves an ID token when not explicitly provided.
  if (!idToken && currentFirebaseUser) {
    try {
      idToken = await currentFirebaseUser.getIdToken();
    } catch {
      idToken = null;
    }
  }

  // This block enforces authenticated-only calls for protected endpoints.
  if (requireAuth && !idToken) {
    throw new Error("יש להתחבר כדי לבצע פעולה זו.");
  }

  const headers = { ...(fetchOptions.headers || {}) };

  // This block sets JSON content type only when a request body exists and no explicit header was provided.
  const body = fetchOptions.body;
  const hasBody = body !== undefined && body !== null;

  if (hasBody && !(body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  // This block attaches the Bearer token when available.
  if (idToken) {
    headers["Authorization"] = `Bearer ${idToken}`;
  }

  const querySuffix = buildQuerySuffix(params);
  const finalPath = `${path}${querySuffix}`;

  try {
    return await fetch(`${API_BASE_URL}${finalPath}`, { ...fetchOptions, headers });
  } catch {
    throw new Error("לא ניתן להתחבר לשרת.");
  }
};
