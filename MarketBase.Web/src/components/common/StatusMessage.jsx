import React from "react";

/*
 * This component displays feedback messages to the user.
 * It supports different visual variants (error, success, info) based on the context.
 */
const StatusMessage = ({ variant, children, className = "" }) => {
  
  // This value sets the default base class and appends specific styling based on the variant.
  let variantClass = "msg-box";
  if (variant === "error") variantClass += " msg-error";
  if (variant === "success") variantClass += " msg-success";
  if (variant === "info") variantClass += " msg-info";

  // This block renders the message container with dynamic styling.
  return <div className={[variantClass, className].filter(Boolean).join(" ")}>{children}</div>;
};

export default StatusMessage;
