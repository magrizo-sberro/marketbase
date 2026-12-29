import React from "react";
import { useParams } from "react-router-dom";
import useListingDetails from "../hooks/listings/useListingDetails";
import useToggleFavorite from "../hooks/favorites/useToggleFavorite";
import useListingPermissions from "../hooks/listings/useListingPermissions";
import { formatPrice } from "../utils/formatUtils";
import ListingGallery from "../components/listing-display/ListingGallery";
import ListingSpecs from "../components/listing-display/ListingSpecs";
import SellerInfoCard from "../components/listing-display/SellerInfoCard";
import LoadingState from "../components/common/LoadingState";
import StatusMessage from "../components/common/StatusMessage";
import "./ListingDetailsPage.css";

/*
 * This page displays the full details of a specific listing.
 * It orchestrates data fetching, favorite toggling, and layout composition.
 */
const ListingDetailsPage = () => {
  const { id } = useParams();

  // This hook fetches the listing data and metadata based on the URL id.
  const { listing, loading, error, resolvedCategoryKey, likesCount, setLikesCount } = useListingDetails(id);

  // This hook manages the favorite status toggling logic and interaction state.
  const { isFavorite, toggleFavorite, error: favError, isBusy } = useToggleFavorite(id, setLikesCount);

  // This hook determines whether the current user is the owner of the listing.
  const { isOwner } = useListingPermissions(listing);

  // This variable holds the formatted price string using the shared utility.
  const formattedPrice = formatPrice(listing?.price);

  // This variable holds the formatted likes count for display.
  const formattedLikes = Number(likesCount || 0).toLocaleString();

  // This function determines the content to render based on loading and error states.
  const renderContent = () => {
    if (loading) {
      return <LoadingState message="טוען את פרטי המודעה..." />;
    }

    if (error || !listing) {
      return <StatusMessage variant="error">{error || "המודעה לא נמצאה."}</StatusMessage>;
    }

    return (
      <div className="listing-content-wrapper">
        <h1 className="page-title text-right">{listing.title}</h1>

        <ListingGallery
          mainImage={listing.mainImageUrl}
          additionalImages={listing.additionalImageUrls}
          title={listing.title}
        />

        <div className="details-top-row">
          <div className="details-top-main">
            {formattedPrice && (
              <p className="details-price">
                מחיר: <span>{formattedPrice}</span>
              </p>
            )}

            <p className="details-likes">
              לייקים: <span>{formattedLikes}</span>
            </p>
          </div>

          <div className="favorite-wrapper">
            {isOwner ? (
              <div className="owner-notice-box">
                <span className="owner-notice-icon">ℹ️</span>
                זו המודעה שלך. לעריכה או מחיקה עבור ל"המודעות שלי". לשינוי פרטי ההתקשרות עבור לדף "הפרופיל שלי."
              </div>
            ) : (
              <>
                <button
                  className="details-favorite-btn"
                  onClick={toggleFavorite}
                  disabled={isBusy}
                  type="button"
                >
                  <span className="details-favorite-icon">{isFavorite ? "♥" : "♡"}</span>
                  <span>{isFavorite ? "הסר ממועדפים" : "שמור במועדפים"}</span>
                </button>

                {favError && <p className="details-favorite-error">{favError}</p>}
              </>
            )}
          </div>
        </div>

        {listing.region && <p className="details-region">📍 {listing.region}</p>}

        <SellerInfoCard listing={listing} />

        {listing.description && (
          <section className="details-section">
            <h2 className="section-title">תיאור המודעה</h2>
            <p className="details-description">{listing.description}</p>
          </section>
        )}

        <ListingSpecs listing={listing} categoryKey={resolvedCategoryKey} />
      </div>
    );
  };

  // This return statement renders the page layout container.
  return (
    <div className="page-wrapper">
      <div className="page-card" dir="rtl">
        {renderContent()}
      </div>
    </div>
  );
};

export default ListingDetailsPage;
