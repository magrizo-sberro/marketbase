/* This file provides filter helpers used for building search query parameters. */

// This function generates standardized min/max field names for range filters, such as price, km, and similar numeric ranges.
export const getRangeFieldNames = (fieldName) => {
  const safeFieldName = String(fieldName || "").trim();
  const capitalized = safeFieldName ? safeFieldName.charAt(0).toUpperCase() + safeFieldName.slice(1) : "";

  return { minName: `min${capitalized}`, maxName: `max${capitalized}` };
};
