import React, { useMemo } from "react";
import { getCategoryConfig } from "../../config/categories";
import "./ListingSpecs.css";

/*
 * This component displays the full specifications grid of a listing.
 * It maps through category configuration to render each relevant field and its value.
 */
const ListingSpecs = ({ listing, categoryKey }) => {
  const config = useMemo(() => getCategoryConfig(categoryKey), [categoryKey]);

  // Prevents rendering if configuration fields or listing data are missing.
  if (!config?.fields || !listing) return null;

  const specItems = config.fields
    .map((field) => {
      const rawValue = listing[field.name];

      // Skips fields with no data.
      if (rawValue == null || rawValue === "") return null;

      let displayValue = rawValue;

      // Standardizes number formatting for numeric fields (adds locale separators).
      if (field.htmlType === "number" || field.valueType === "int") {
        const num = Number(rawValue);
        if (!Number.isNaN(num)) {
          displayValue = num.toLocaleString();
        }
      }

      return (
        <div key={field.name} className="details-extra-item">
          <span className="details-extra-label">{field.label}</span>
          <span className="details-extra-value">{displayValue}</span>
        </div>
      );
    })
    .filter(Boolean);

  // Hides the entire section if no specifications are available.
  if (specItems.length === 0) return null;

  return (
    <section className="details-section">
      <h2 className="section-title">פרטים נוספים</h2>
      <div className="details-extra-grid">{specItems}</div>
    </section>
  );
};

export default ListingSpecs;
