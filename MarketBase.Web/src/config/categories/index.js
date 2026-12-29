/*
 * This module aggregates all category configuration files and handles data transformation.
 * It focuses strictly on configuration retrieval and payload construction, leaving UI concerns to components.
 */

// This constant automatically imports all configuration files ending with "Config.js" in the current directory.
const exportedModules = import.meta.glob("./*Config.js", { eager: true });

// This helper function extracts the default export from the module.
const normalizeConfig = (moduleExports) => moduleExports?.default ?? null;

// This constant creates a map of category keys to their respective configuration objects.
export const categoryFormConfig = Object.values(exportedModules).reduce((acc, moduleExports) => {
  const config = normalizeConfig(moduleExports);

  // Skip if the config is invalid or missing the required key.
  if (!config?.categoryKey) {
    return acc;
  }

  acc[config.categoryKey] = config;
  return acc;
}, {});

// This function retrieves the configuration object for a specific category key.
export const getCategoryConfig = (categoryKey) => categoryFormConfig[categoryKey] ?? null;

// This function processes form values based on the configuration to create the backend payload.
export const buildCategorySpecificPayload = (categoryKey, values) => {
  const config = getCategoryConfig(categoryKey);

  // If no config or values exist, return an empty object.
  if (!config || !values) {
    return {};
  }

  const result = {};
  const fields = Array.isArray(config.fields) ? config.fields : [];

  for (const field of fields) {
    const name = field?.name;
    if (!name) continue;

    const rawValue = values[name];

    // Handle integer fields (converting strings to numbers and preserving nulls).
    if (field.valueType === "int") {
      if (rawValue === "" || rawValue === null || rawValue === undefined) {
        result[name] = typeof field.defaultValue === "number" ? field.defaultValue : null;
        continue;
      }

      const parsed = Number(rawValue);
      result[name] = Number.isNaN(parsed) ? null : parsed;
      continue;
    }

    // Handle standard string fields.
    result[name] = rawValue === undefined || rawValue === null || rawValue === "" ? null : rawValue;
  }

  return result;
};
