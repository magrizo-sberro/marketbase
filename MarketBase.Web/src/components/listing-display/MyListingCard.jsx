import React from "react";
import { formatDate } from "../../utils/formatUtils";
import { formatPrice } from "../../utils/formatUtils";
import "./MyListingCard.css";

/*
 * This component renders a management card for a user's own listing.
 * It provides actions for viewing, editing, and deleting the listing.
 */
const MyListingCard = ({ listing, onView, onEdit, onDelete, isDeleting }) => {
  
  // Renders the card with listing details and management actions.
  return (
    <div
      className="my-listings-card clickable-card"
      onClick={() => onView(listing.id)}
    >
      {/* Visual representation of the listing. */}
      <div className="my-listings-image-wrapper">
        {listing.mainImageUrl ? (
          <img
            src={listing.mainImageUrl}
            alt={listing.title}
            className="my-listings-image"
          />
        ) : (
          <div className="my-listings-image-placeholder">אין תמונה</div>
        )}
      </div>

      {/* Main content and metadata section. */}
      <div className="my-listings-card-body">
        <h2 className="my-listings-card-title">{listing.title}</h2>

        <div className="my-listings-card-row">
          {listing.price != null && (
            <span className="my-listings-price">{formatPrice(listing.price)}</span>
          )}
          {listing.categoryName && (
            <span className="my-listings-category">{listing.categoryName}</span>
          )}
        </div>

        {listing.createdAt && (
          <div className="my-listings-card-row my-listings-date-row">
            <span className="my-listings-date-text">
              פורסם ב: {formatDate(listing.createdAt)}
            </span>
          </div>
        )}

        {/* Management action buttons. */}
        <div className="my-listings-actions">
          <button
            type="button"
            className="btn-edit"
            onClick={(event) => {
              event.stopPropagation();
              onEdit(listing);
            }}
          >
            עריכה
          </button>

          <button
            type="button"
            className="btn-delete"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(listing.id);
            }}
            disabled={isDeleting}
          >
            {isDeleting ? "מוחק..." : "מחיקה"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MyListingCard;
