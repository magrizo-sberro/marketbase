/* This file provides profile form helpers (placeholders, validation, and payload building). */

export const MAX_TAGLINE_LENGTH = 80;

// This function resolves which email address to display as a placeholder in the profile form.
export const getEmailPlaceholder = (contactEmail, loginEmail) => {
  return contactEmail || loginEmail || "example@mail.com";
};

// This function determines the initial visibility setting based on backend flags.
export const getInitialVisibility = (data) => {
  if (data.showEmailInListings && data.showPhoneInListings) {
    return "both";
  }

  if (data.showPhoneInListings) {
    return "phone";
  }

  return "email";
};

// This function validates the profile form data.
export const validateProfileForm = (formData, loginEmail) => {
  const errors = {};
  const { contactVisibility, contactPhone, contactEmail, tagline } = formData;

  if ((contactVisibility === "phone" || contactVisibility === "both") && !contactPhone.trim()) {
    errors.contactPhone = "יש למלא מספר טלפון.";
  }

  if ((contactVisibility === "email" || contactVisibility === "both") && !contactEmail.trim() && !loginEmail) {
    errors.contactEmail = "יש למלא אימייל.";
  }

  if (tagline.length > MAX_TAGLINE_LENGTH) {
    errors.tagline = "טקסט ארוך מדי.";
  }

  return errors;
};

// This function prepares the payload for the API update.
export const buildProfilePayload = (formData) => {
  const { contactVisibility, contactPhone, contactEmail, region, tagline } = formData;

  return {
    contactPhone: contactPhone.trim() || null,
    contactEmail: contactEmail.trim() || null,
    region: region.trim() || null,
    profileNote: tagline.trim() || null,
    showEmailInListings: contactVisibility === "email" || contactVisibility === "both",
    showPhoneInListings: contactVisibility === "phone" || contactVisibility === "both",
  };
};
