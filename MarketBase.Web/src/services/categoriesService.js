import { apiFetch, handleResponse } from "./apiClient";

/*
 * This service provides category data access for the frontend.
 * It wraps CategoriesController endpoints and keeps API calls consistent.
 */

// This function fetches all categories for menus and pickers.
export const getCategories = async () => {
  const response = await apiFetch("/api/categories");
  return handleResponse(response, "לא ניתן לטעון קטגוריות.");
};
