/*
 * This file provides formatting helpers used across the application.
 * It centralizes common display formatting for numbers, dates, prices, and warranty values.
 */

// This function formats a number with locale separators for better readability.
export const formatNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  return Number(value).toLocaleString("he-IL");
};

// This function formats a warranty period label in months.
export const formatWarranty = (value) => {
  return value && value > 0 ? `${value} חודשים` : null;
};

// This function formats an ISO date string into a localized date display.
export const formatDate = (dateString) => {
  if (!dateString) {
    return "";
  }

  const date = new Date(dateString);

  // This check ensures the input can be parsed as a valid date.
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit", year: "numeric" });
};

// This function formats a numeric price value using the Hebrew locale and appends the currency symbol.
export const formatPrice = (price) => {
  if (price === null || price === undefined || price === "") {
    return "";
  }

  const numPrice = Number(price);
  if (Number.isNaN(numPrice)) {
    return price;
  }

  return `${numPrice.toLocaleString("he-IL")} ₪`;
};
