import React from "react";
import CategorySpecificFields from "./CategorySpecificFields";
import "./ListingDetailsFields.css";

/*
 * This component renders the primary listing details form section.
 * It includes global fields like title, price, and description, plus category-specific inputs.
 */
const ListingDetailsFields = ({ titleValue, onTitleChange, descriptionValue, onDescriptionChange, priceValue, 
  onPriceChange, titlePlaceholder, descriptionPlaceholder, pricePlaceholder, categoryKey,
  categorySpecificValues, onCategorySpecificChange }) => {

  return (
    <section className="listing-field-section">
      {/* Section header with guidance for the user. */}
      <div className="listing-section-header">
        <h2 className="listing-section-title">תיאור כללי</h2>
        <p className="listing-section-description">
          ספרו על המודעה בצורה ברורה ומדויקת כדי לקבל פניות איכותיות יותר.
        </p>
      </div>

      {/* Grid for main properties: Title and Price. */}
      <div className="listing-grid">
        <div className="listing-field-wrapper">
          <label className="listing-label">
            כותרת <span className="required-star">*</span>
          </label>
          <input
            className="form-input"
            value={titleValue}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder={titlePlaceholder}
            required
          />
        </div>

        <div className="listing-field-wrapper">
          <label className="listing-label">
            מחיר <span className="required-star">*</span>
          </label>
          <input
            type="number"
            className="form-input"
            value={priceValue}
            onChange={(event) => onPriceChange(event.target.value)}
            placeholder={pricePlaceholder}
            required
          />
        </div>
      </div>

      {/* Full-width description textarea. */}
      <div className="listing-field-wrapper">
        <label className="listing-label">
          תיאור <span className="required-star">*</span>
        </label>
        <textarea
          className="form-textarea listing-main-description"
          value={descriptionValue}
          onChange={(event) => onDescriptionChange(event.target.value)}
          placeholder={descriptionPlaceholder}
          required
        />
      </div>

      {/* Dynamic fields container based on the selected category. */}
      <div className="listing-category-fields">
        <CategorySpecificFields
          categoryKey={categoryKey}
          values={categorySpecificValues}
          onChange={onCategorySpecificChange}
        />
      </div>
    </section>
  );
};

export default ListingDetailsFields;
