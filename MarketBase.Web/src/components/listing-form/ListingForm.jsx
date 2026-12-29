import React from "react";
import ListingDetailsFields from "./ListingDetailsFields";
import ListingImageFields from "./ListingImageFields";
import SubmitButton from "../common/SubmitButton";
import StatusMessage from "../common/StatusMessage";
import BackButton from "../common/BackButton";

/*
 * This component renders the complete form for creating or editing a listing.
 * It coordinates between detail fields, image uploads, and submission status.
 */
const ListingForm = ({ pageTitle, onBack, backLabel, formState, formHandlers, placeholders, imageState, imageHandlers,
  existingImages, onSubmit, isSubmitting, submitError, submitSuccess, successMessage, submitButtonLabel, submittingLabel, mainImageLabel }) => {

  const resolvedSubmitButtonLabel = submitButtonLabel?.trim() || "שמירה";
  const resolvedSubmittingLabel = submittingLabel?.trim() || "שומר...";
  const hasUploadError = Boolean(imageState.uploadError);

  return (
    <div className="page-wrapper">
      <div className="page-card" dir="rtl">
        {/* Navigation bar with back action. */}
        <div className="action-bar-top">
          <BackButton onClick={onBack} className="btn-back-width">
            {backLabel}
          </BackButton>
        </div>

        {/* Page header section. */}
        <header className="listing-form-header">
          <h1 className="page-title">{pageTitle}</h1>
        </header>

        {/* Primary form body. */}
        <section>
          <form onSubmit={onSubmit}>
            {/* General and category-specific data fields. */}
            <ListingDetailsFields
              titleValue={formState.title}
              onTitleChange={formHandlers.setTitle}
              descriptionValue={formState.description}
              onDescriptionChange={formHandlers.setDescription}
              priceValue={formState.price}
              onPriceChange={formHandlers.setPrice}
              titlePlaceholder={placeholders.title}
              descriptionPlaceholder={placeholders.description}
              pricePlaceholder={placeholders.price}
              categoryKey={formState.categoryKey}
              categorySpecificValues={formState.categorySpecificValues}
              onCategorySpecificChange={formHandlers.setCategorySpecificValues}
            />

            {/* Media upload and management section. */}
            <ListingImageFields
              mainImageLabel={mainImageLabel}
              mainImageRequired={!existingImages?.hasExistingMain}
              onMainImageChange={imageHandlers.onMainImageChange}
              mainImageFile={imageState.mainImageFile}
              existingMainImageUrl={existingImages?.mainUrl}
              onRemoveMainImage={imageHandlers.onRemoveExistingMain}
              onRemoveNewMainImage={imageHandlers.onRemoveNewMainImage}
              onAdditionalImagesChange={imageHandlers.onAdditionalImagesChange}
              additionalImageFiles={imageState.additionalImageFiles}
              existingAdditionalImageUrls={imageState.existingUrls}
              onRemoveAdditionalImage={imageHandlers.onRemoveExistingAdditional}
              onRemoveNewAdditionalImage={imageHandlers.onRemoveNewAdditionalImage}
              maxAdditionalImages={imageState.maxAdditionalImages}
              wasSelectionSliced={imageState.wasSelectionSliced}
            />

            {/* Error and Success notifications. */}
            {(submitError || hasUploadError) && (
              <StatusMessage variant="error">
                {submitError || imageState.uploadError}
              </StatusMessage>
            )}

            {submitSuccess && (
              <StatusMessage variant="success">{successMessage}</StatusMessage>
            )}

            {/* Submission actions bar. */}
            <div className="action-bar-bottom">
              <SubmitButton
                isSubmitting={
                  isSubmitting ||
                  imageState.isUploadingMain ||
                  imageState.isUploadingAdditional
                }
                idleLabel={resolvedSubmitButtonLabel}
                submittingLabel={resolvedSubmittingLabel}
                className="btn-submit-width"
              />
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};

export default ListingForm;
