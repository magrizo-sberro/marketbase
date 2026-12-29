import { apiFetch, handleResponse } from "./apiClient";

/*
 * This service manages the core listings lifecycle and search functionality.
 * It wraps ListingsController endpoints and keeps API calls consistent.
 */

// This function fetches a single listing by its unique identifier (public endpoint).
export const getListingById = async (listingId) => {
  const response = await apiFetch(`/api/listings/${listingId}`);
  return handleResponse(response, "לא ניתן לטעון מודעה.");
};

// This function performs a public search for listings using paging/sorting/filter params.
export const searchListings = async (queryParams) => {
  const response = await apiFetch("/api/listings/search", { params: queryParams });
  return handleResponse(response, "לא ניתן לחפש מודעות.");
};

// This function retrieves listings created by the authenticated user.
export const getMyListings = async (queryParams) => {
  const response = await apiFetch("/api/listings/my", { requireAuth: true, params: queryParams });
  return handleResponse(response, "לא ניתן לטעון את המודעות שלי.");
};

// This function creates a new listing (authenticated endpoint).
export const createListing = async (payload) => {
  const response = await apiFetch("/api/listings", { method: "POST", requireAuth: true, body: JSON.stringify(payload) });
  return handleResponse(response, "לא ניתן ליצור מודעה.");
};

// This function updates an existing listing (authenticated endpoint).
export const updateListing = async (listingId, payload) => {
  const response = await apiFetch(`/api/listings/${listingId}`, { method: "PUT", requireAuth: true, body: JSON.stringify(payload) });
  return handleResponse(response, "לא ניתן לעדכן מודעה.");
};

// This function deletes an existing listing (authenticated endpoint).
export const deleteListing = async (listingId) => {
  const response = await apiFetch(`/api/listings/${listingId}`, { method: "DELETE", requireAuth: true });
  return handleResponse(response, "לא ניתן למחוק מודעה.");
};
