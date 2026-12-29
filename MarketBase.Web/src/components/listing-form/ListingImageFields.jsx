import React from "react";
import ListingImageGrid from "./ListingImageGrid";
import { calculateImageQuota } from "../../utils/imageUtils";
import "./ListingImageFields.css";

/*
 * This component manages the image upload section for listings.
 * It coordinates the main cover image and delegates the additional images grid to ListingImageGrid
 * by passing raw File objects and server URLs.
 */
const ListingImageFields = ({ mainImageLabel, mainImageRequired, onMainImageChange, mainImageFile, existingMainImageUrl, onRemoveMainImage,
  onRemoveNewMainImage, onAdditionalImagesChange, additionalImageFiles, existingAdditionalImageUrls, onRemoveAdditionalImage, onRemoveNewAdditionalImage,
  maxAdditionalImages, wasSelectionSliced }) => {

  const resolvedMainImageLabel = mainImageLabel?.trim() || "תמונה ראשית";

  // Calculate remaining upload capacity and current status.
  const { total, remaining, isMaxReached } = calculateImageQuota(
    existingAdditionalImageUrls,
    additionalImageFiles,
    maxAdditionalImages
  );

  const showMainInput = !existingMainImageUrl && !mainImageFile;

  const handleRemoveExistingMain = () => {
    if (window.confirm("להסיר את התמונה הראשית הקיימת?")) {
      onRemoveMainImage();
    }
  };

  return (
    <section className="listing-field-section">
      {/* Section header with guidance for the user. */}
      <div className="listing-section-heading">
        <h2 className="listing-section-title">תמונות איכותיות</h2>
        <p className="listing-section-description">תמונות טובות מוכרות מהר יותר.</p>
      </div>

      <div className="listing-upload-grid">
        {/* Main cover image management section. */}
        <div className="listing-upload-card">
          <div className="listing-upload-header">
            <span className="listing-label">{resolvedMainImageLabel}</span>
            {mainImageRequired && <span className="listing-chip">חובה</span>}
          </div>

          {/* Existing cover image from server. */}
          {existingMainImageUrl && (
            <div className="existing-image-preview">
              <img
                src={existingMainImageUrl}
                alt="Main"
                className="preview-thumb"
              />
              <button
                type="button"
                className="btn-remove-image"
                onClick={handleRemoveExistingMain}
              >
                ✕
              </button>
              <span className="preview-label existing">קיימת</span>
            </div>
          )}

          {/* New cover image preview using a temporary Blob URL for immediate feedback. */}
          {!existingMainImageUrl && mainImageFile && (
            <div className="existing-image-preview">
              <img
                src={URL.createObjectURL(mainImageFile)}
                alt="New Main"
                className="preview-thumb"
              />
              <button
                type="button"
                className="btn-remove-image"
                onClick={onRemoveNewMainImage}
              >
                ✕
              </button>
              <span className="preview-label new">חדשה</span>
            </div>
          )}

          {/* Empty state trigger for main image selection. */}
          {showMainInput && (
            <label className="listing-upload-box">
              <input
                type="file"
                accept="image/*"
                onChange={onMainImageChange}
                className="listing-upload-input"
              />
              <p className="listing-upload-title">בחרו תמונה ראשית</p>
            </label>
          )}
        </div>

        {/* Additional photos grid and upload section. */}
        <div className="listing-upload-card">
          <div className="listing-upload-header">
            <span className="listing-label">
              תמונות נוספות ({total}/{maxAdditionalImages})
            </span>
          </div>

          {/* Render the grid of small image previews by passing raw files. */}
          <ListingImageGrid
            existingUrls={existingAdditionalImageUrls}
            newFiles={additionalImageFiles}
            onRemoveExisting={onRemoveAdditionalImage}
            onRemoveNew={onRemoveNewAdditionalImage}
          />

          {/* Upload trigger for additional images, hidden when limit is reached. */}
          {!isMaxReached ? (
            <label className="listing-upload-box mt-2 small-uploader">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onAdditionalImagesChange}
                className="listing-upload-input"
              />
              <div>
                <p className="listing-upload-title text-sm">+ הוסף תמונות</p>
                <p className="listing-upload-subtitle text-xs">
                  (נותרו {remaining} מקומות)
                </p>
              </div>
            </label>
          ) : (
            <p className="listing-helper-text text-info">הגעת למקסימום תמונות.</p>
          )}

          {/* Notification when selection is automatically limited. */}
          {wasSelectionSliced && (
            <p className="listing-helper-text text-info">
              המכסה הוגבלה ל-{maxAdditionalImages} תמונות בסך הכל.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default ListingImageFields;
