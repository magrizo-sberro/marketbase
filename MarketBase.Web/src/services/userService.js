import { apiFetch, handleResponse } from "./apiClient";

/*
 * This service provides user data access for the frontend.
 * It wraps UsersController endpoints and keeps API calls consistent.
 */

/*
 * This function syncs the authenticated user into the API database.
 * It relies on apiFetch to attach a Firebase Bearer token when available,
 * and sends profile fields only.
 */
export const syncUser = async (fullName) => {
  const response = await apiFetch("/api/users/sync", { method: "POST", requireAuth: true, body: JSON.stringify({ fullName }) });
  return handleResponse(response, "לא ניתן לסנכרן משתמש.");
};

// This function retrieves the current authenticated user's profile.
export const getCurrentUser = async () => {
  const response = await apiFetch("/api/users/me", { requireAuth: true });
  return handleResponse(response, "לא ניתן לטעון פרופיל.");
};

// This function updates the current authenticated user's profile.
export const updateProfile = async (payload) => {
  const response = await apiFetch("/api/users/profile", { method: "PUT", requireAuth: true, body: JSON.stringify(payload) });
  return handleResponse(response, "לא ניתן לעדכן פרופיל.");
};