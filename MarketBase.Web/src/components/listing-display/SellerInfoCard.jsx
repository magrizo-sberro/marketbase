import React from "react";
import "./SellerInfoCard.css";

/*
 * This component renders the seller's contact information and profile note.
 * It only displays if at least one piece of contact information is available.
 */
const SellerInfoCard = ({ listing }) => {
  const { contactPhone, contactEmail, profileNote, sellerName } = listing;

  // Prevents rendering if no contact information or note exists.
  if (!contactPhone && !contactEmail && !profileNote) return null;

  return (
    <div className="seller-card">
      <div className="seller-header">
        <span className="seller-label">שם המוכר</span>
        <span className="seller-value">{sellerName || "לא צוין"}</span>
      </div>

      {/* Optional personal note from the seller. */}
      {profileNote && <div className="seller-note">{profileNote}</div>}

      {/* Detailed contact methods list. */}
      <div className="seller-info-list">
        {contactPhone && (
          <div className="seller-info-row">
            <span className="seller-label">טלפון</span>
            <span className="seller-value">{contactPhone}</span>
          </div>
        )}

        {contactEmail && (
          <div className="seller-info-row">
            <span className="seller-label">אימייל</span>
            <span className="seller-value">{contactEmail}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerInfoCard;
