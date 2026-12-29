import { apiFetch, handleResponse } from "./apiClient";

/*
 * This service submits contact messages to the API.
 * It wraps ContactMessagesController endpoints and keeps request handling consistent.
 */

// This function creates a new contact message for the authenticated user.
export const sendContactMessage = async (payload) => {
  const response = await apiFetch("/api/contactmessages", { method: "POST", requireAuth: true, body: JSON.stringify(payload) });
  return handleResponse(response, "לא ניתן לשלוח הודעה.");
};
