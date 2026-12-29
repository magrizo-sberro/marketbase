import React from "react";
import { getCategoryConfig } from "../../config/categories";
import { isFieldRequired } from "../../utils/listingUtils";

/*
 * This component renders dynamic form fields based on the selected category configuration.
 * It handles input types, validation states, and value updates.
 */
const CategorySpecificFields = ({ categoryKey, values = {}, onChange }) => {
  const config = getCategoryConfig(categoryKey);

  if (!categoryKey) {
    return null;
  }

  // Displays a helper message if the category configuration is missing.
  if (!config) {
    return (
      <div className="listing-field-wrapper">
        <p className="listing-helper-text">
          {`לא נמצאו שדות ייחודיים עבור הקטגוריה "${categoryKey}". ניתן להמשיך ללא שדות נוספים.`}
        </p>
      </div>
    );
  }

  // This function updates a single field value within the global values object.
  const handleFieldChange = (name, newValue) => {
    onChange({
      ...values,
      [name]: newValue,
    });
  };

  // This function renders a single input based on its configuration object.
  const renderInput = (field) => {
    const { name, label, htmlType, placeholder, min, max, step, options } = field;

    const value = values[name] ?? "";
    const isRequired = isFieldRequired(field, values);

    // Shared attributes for all input types.
    const commonProps = {
      className: htmlType === "textarea" ? "form-textarea" : "form-input",
      value,
      onChange: (event) => handleFieldChange(name, event.target.value),
      placeholder: placeholder || "",
      required: isRequired,
    };

    // Full-width styling for textareas.
    const containerStyle = htmlType === "textarea" ? { gridColumn: "1 / -1" } : {};

    const labelElement = (
      <label className="listing-label">
        {label} {isRequired && <span className="required-star">*</span>}
      </label>
    );

    // Dropdown selection rendering.
    if (htmlType === "select" && options) {
      return (
        <div key={name} className="listing-field-wrapper" style={containerStyle}>
          {labelElement}
          <select {...commonProps} className="form-select">
            <option value="">{`בחר ${label}...`}</option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      );
    }

    // Multiline text rendering.
    if (htmlType === "textarea") {
      return (
        <div key={name} className="listing-field-wrapper" style={containerStyle}>
          {labelElement}
          <textarea {...commonProps} />
        </div>
      );
    }

    // Standard text or numeric input rendering.
    return (
      <div key={name} className="listing-field-wrapper" style={containerStyle}>
        {labelElement}
        <input
          type={htmlType === "number" ? "number" : "text"}
          {...commonProps}
          {...(min !== undefined && { min })}
          {...(max !== undefined && { max })}
          {...(step !== undefined && { step })}
        />
      </div>
    );
  };

  // This constant holds the category fields retrieved from the configuration.
  const allFields = config.fields || [];

  return <div className="listing-grid">{allFields.map(renderInput)}</div>;
};

export default CategorySpecificFields;
