import React, { Fragment } from "react";
import { getCategoryConfig } from "../../config/categories";
import { REGIONS } from "../../config/regions";
import { getRangeFieldNames } from "../../utils/filterUtils";
import "./DynamicFilters.css";

/*
 * This component dynamically renders filter inputs based on the category configuration.
 * It supports ranges, dropdowns, and text searches.
 */
const DynamicFilters = ({ categoryKey, filters, onFilterChange }) => {
  const config = getCategoryConfig(categoryKey);

  // Dispatches filter changes to the parent container.
  const handleChange = (name, value) => {
    onFilterChange(name, value);
  };

  // Helper to render dual input fields for range-based filtering.
  const renderRangeGroup = (label, minName, maxName, key) => {
    return (
      <Fragment key={key}>
        <div className="filter-group">
          <label>{label} מ-</label>
          <input
            type="number"
            value={filters[minName] || ""}
            onChange={(event) => handleChange(minName, event.target.value)}
            className="form-input"
            min="0"
            placeholder="0"
          />
        </div>

        <div className="filter-group">
          <label>{label} עד-</label>
          <input
            type="number"
            value={filters[maxName] || ""}
            onChange={(event) => handleChange(maxName, event.target.value)}
            className="form-input"
            min="0"
            placeholder="ללא הגבלה"
          />
        </div>
      </Fragment>
    );
  };

  // Determines the correct input type to render based on field configuration.
  const renderField = (field) => {
    if (!field.isFilter) return null;

    // Range fields like mileage or year.
    if (field.filterType === "range") {
      const { minName, maxName } = getRangeFieldNames(field.name);
      return renderRangeGroup(field.label, minName, maxName, field.name);
    }

    // Dropdown selections.
    if (field.htmlType === "select" && field.options) {
      return (
        <div key={field.name} className="filter-group">
          <label>{field.label}</label>
          <select
            name={field.name}
            value={filters[field.name] || ""}
            onChange={(event) => handleChange(field.name, event.target.value)}
            className="form-select"
          >
            <option value="">הכל</option>
            {field.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      );
    }

    // Standard text or numeric inputs.
    return (
      <div key={field.name} className="filter-group">
        <label>{field.label}</label>
        <input
          type={field.htmlType === "number" ? "number" : "text"}
          name={field.name}
          value={filters[field.name] || ""}
          onChange={(event) => handleChange(field.name, event.target.value)}
          placeholder={field.placeholder || "חפש..."}
          className="form-input"
          min={field.htmlType === "number" ? "0" : undefined}
        />
      </div>
    );
  };

  // Retrieved fields directly from the new flat structure.
  const fields = config?.fields || [];

  return (
    <>
      <h3 className="filters-title">סינון מתקדם</h3>

      <div className="filters-grid">
        {/* Global region selection section. */}
        <div className="filter-group">
          <label>אזור מגורים</label>
          <select
            name="region"
            value={filters.region || ""}
            onChange={(event) => handleChange("region", event.target.value)}
            className="form-select"
          >
            <option value="">כל הארץ</option>
            {REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>

        {/* Static price range section. */}
        {renderRangeGroup("מחיר", "minPrice", "maxPrice", "priceRange")}

        {/* Dynamic category specific fields section. */}
        {fields.map((field) => renderField(field))}
      </div>
    </>
  );
};

export default DynamicFilters;
