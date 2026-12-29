/* This file provides utility functions for listing data, validations, and badge generation. */

// This function builds preview badges based on category field configuration and listing values.
export const getListingPreviewBadges = (listing, config) => {
  if (!config?.fields || !listing) {
    return [];
  }

  const badges = [];

  config.fields.forEach((field) => {
    if (!field.showInPreview) {
      return;
    }

    let value = listing[field.name];

    if (value === undefined || value === null || value === "") {
      return;
    }

    if (field.formatPreview && typeof field.formatPreview === "function") {
      value = field.formatPreview(value);
    } else if (field.htmlType === "checkbox") {
      value = value ? "כן" : "לא";
    } else if (field.htmlType === "number" || field.valueType === "int") {
      const num = Number(value);

      if (!Number.isNaN(num)) {
        value = num.toLocaleString("he-IL");
      }
    }

    if (value !== null && value !== "") {
      badges.push({ label: field.label, value });
    }
  });

  return badges;
};


// This function truncates text to a maximum length and appends ellipsis if needed.
export const truncateText = (text, maxLength) => {
  if (!text || text.length <= maxLength) {
    return text;
  }

  return `${text.substring(0, maxLength)}...`;
};

// This function determines whether a field is required based on static config and current form values.
export const isFieldRequired = (field, currentValues) => {
  const { required, nullable, requiredIfFilled } = field;

  // This flag covers static requirement configuration.
  const isPermanentlyRequired = required === true || nullable === false;

  // This block covers dynamic requirement based on another field being filled.
  const dependentValue = requiredIfFilled ? currentValues?.[requiredIfFilled] : null;
  const hasDependentValue =
    dependentValue !== null &&
    dependentValue !== undefined &&
    String(dependentValue).trim().length > 0;

  return isPermanentlyRequired || (Boolean(requiredIfFilled) && hasDependentValue);
};
