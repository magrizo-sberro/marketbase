import { apiFetch, handleResponse } from "./apiClient";

/*
 * This service provides favorites operations for the authenticated user.
 * It wraps FavoritesController endpoints and keeps API calls consistent.
 */

// This function fetches the authenticated user's favorite listings with paging and sorting.
export const getMyFavorites = async (queryParams) => {
  const response = await apiFetch("/api/favorites/my", { requireAuth: true, params: queryParams });
  return handleResponse(response, "לא ניתן לטעון מועדפים.");
};

// This function checks whether the authenticated user marked a listing as favorite.
export const checkFavoriteStatus = async (listingId) => {
  const response = await apiFetch(`/api/favorites/check/${listingId}`, { requireAuth: true });
  return handleResponse(response, "לא ניתן לבדוק סטטוס מועדף.");
};

// This function adds a listing to the authenticated user's favorites.
export const addFavorite = async (listingId) => {
  const response = await apiFetch(`/api/favorites/${listingId}`, { method: "POST", requireAuth: true });
  return handleResponse(response, "לא ניתן להוסיף למועדפים.");
};

// This function removes a listing from the authenticated user's favorites.
export const removeFavorite = async (listingId) => {
  const response = await apiFetch(`/api/favorites/${listingId}`, { method: "DELETE", requireAuth: true });
  return handleResponse(response, "לא ניתן להסיר ממועדפים.");
};
