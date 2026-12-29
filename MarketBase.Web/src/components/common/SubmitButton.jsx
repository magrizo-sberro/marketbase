import React from "react";

/*
 * This component renders the primary action button for forms.
 * It automatically handles the submitting state (loading text) and disabled logic.
 */
const SubmitButton = ({ isSubmitting, idleLabel, submittingLabel, disabled = false, className = "", onClick }) => {

  // This value combines the primary button styling with any custom classes.
  const combinedClassName = ["btn-primary", className].filter(Boolean).join(" ");

  // This value determines if the button should trigger a form submit or just a standard click action.
  const buttonType = onClick ? "button" : "submit";

  // This block renders the button, toggling the label based on submission state.
  return (
    <button
      type={buttonType}
      className={combinedClassName}
      disabled={isSubmitting || disabled}
      onClick={onClick}
    >
      {isSubmitting ? submittingLabel : idleLabel}
    </button>
  );
};

export default SubmitButton;
