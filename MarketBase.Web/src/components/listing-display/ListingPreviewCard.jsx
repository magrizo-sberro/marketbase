import React, { useMemo } from "react";
import { getCategoryConfig } from "../../config/categories";
import { formatDate } from "../../utils/formatUtils";
import { formatPrice } from "../../utils/formatUtils";
import { MAX_TAGLINE_LENGTH } from "../../utils/profileUtils";
import { getListingPreviewBadges, truncateText } from "../../utils/listingUtils";
import useListingPermissions from "../../hooks/listings/useListingPermissions";
import "./ListingPreviewCard.css";

/*
 * This component renders a compact preview card for a listing.
 * It displays essential info like title, price, badges, and a thumbnail.
 */
const ListingPreviewCard = ({ listing, categoryKey, onClick }) => {
  const { title, description, price, mainImageUrl, region, createdAt } = listing;

  // Retrieves category configuration and calculates badges to display.
  const config = useMemo(() => getCategoryConfig(categoryKey), [categoryKey]);
  const badges = useMemo(() => getListingPreviewBadges(listing, config), [listing, config]);

  // Checks ownership permissions to display the owner badge.
  const { isOwner } = useListingPermissions(listing);

  return (
    <div className="listing-row-card" onClick={onClick}>
      <div className="listing-content-left">
        <div className="listing-header">
          <div className="listing-title-wrapper">
            <h3 className="listing-title">{title || "מודעה ללא כותרת"}</h3>
            {isOwner && <span className="badge-owner">שלי</span>}
          </div>

          <div className="listing-meta-info">
            {region && <span>📍 {region}</span>}
            {createdAt && <span>📅 {formatDate(createdAt)}</span>}
          </div>
        </div>

        {badges.length > 0 && (
          <div className="listing-badges">
            {badges.map((badge, index) => (
              <span key={index} className="info-badge">
                {badge.label && !String(badge.value).startsWith(badge.label)
                  ? `${badge.label}: ${badge.value}`
                  : badge.value}
              </span>
            ))}
          </div>
        )}

        {description && (
          <p className="listing-desc">
            {truncateText(description, MAX_TAGLINE_LENGTH)}
          </p>
        )}

        {price != null && <p className="listing-price">{formatPrice(price)}</p>}
      </div>

      {mainImageUrl && (
        <div className="listing-content-right">
          <img src={mainImageUrl} alt={title} className="listing-img-thumb" />
        </div>
      )}
    </div>
  );
};

export default ListingPreviewCard;
