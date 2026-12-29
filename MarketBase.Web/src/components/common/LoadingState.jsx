import React from "react";

/*
 * This component displays a standardized loading state with a visual spinner.
 * It ensures a consistent feedback UI while data is being fetched.
 */
const LoadingState = ({ message, className = "" }) => {
  
  // This value combines the base styling with the loading container layout and custom classes.
  const combinedClassName = ["msg-box msg-info loading-container", className].filter(Boolean).join(" ");

  // This block renders the loading box with a spinner and the provided message.
  return (
    <div className={combinedClassName}>
      <div className="spinner"></div>
      <span>{message}</span>
    </div>
  );
};

export default LoadingState;
