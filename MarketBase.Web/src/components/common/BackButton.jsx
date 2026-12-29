import React from "react";

/*
 * This component renders a standardized secondary button.
 * It is designed specifically for navigating back to the previous step or page.
 */
const BackButton = ({ onClick, children, className = "" }) => {
  
  // This value combines the default secondary styling with any custom classes.
  const combinedClassName = ["btn-secondary", className].filter(Boolean).join(" ");

  // This block renders the navigation button.
  return (
    <button type="button" className={combinedClassName} onClick={onClick}>
      {children}
    </button>
  );
};

export default BackButton;
