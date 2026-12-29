import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useCategories from "../hooks/categories/useCategories";
import useListingForm from "../hooks/listings/useListingForm";
import useListingImages from "../hooks/listings/useListingImages";
import CategoryPicker from "../components/common/CategoryPicker";
import ListingForm from "../components/listing-form/ListingForm";

/*
 * This page serves as a high-level orchestrator for creating new listings.
 * It delegates all business logic and API communication to specialized hooks and services.
 */
const SUCCESS_REDIRECT_DELAY_MS = 2000;

const CreateListingPage = () => {
  const navigate = useNavigate();

  // This hook manages the retrieval and state of listing categories from the service layer.
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();

  // This hook encapsulates the form state and the final submission logic to the backend.
  const form = useListingForm({
    mode: "create",
    categories: categories,
  });

  // This hook manages the entire image lifecycle including local selection and storage uploads.
  const images = useListingImages({
    pathPrefix: form.categoryKey ? `listings/${form.categoryKey}` : "",
  });

  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // This effect clears local error states when the user updates the mandatory main image.
  useEffect(() => {
    if (images.mainImageFile) {
      setSubmitError(null);
    }
  }, [images.mainImageFile]);

  // This function initializes the form for a specific category and resets local UI states.
  const handleCategorySelect = (category) => {
    form.handleCategorySelect(category);
    resetLocalUIState();
  };

  // This function returns the user to the category picker and wipes all current progress.
  const handleBackToCategories = () => {
    form.setSelectedCategory(null);
    resetLocalUIState();
  };

  // This function ensures the page returns to a clean state by resetting all managed hooks.
  const resetLocalUIState = () => {
    form.resetForm();
    images.resetImages();
    setSubmitError(null);
    setSubmitSuccess(false);
    images.clearUploadError();
  };

  // This function triggers the orchestrated submission process through the form hook.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      setIsSubmitting(true);

      // We delegate the actual creation to the form hook which coordinates with services.
      const createdListing = await form.submit(images);

      setSubmitSuccess(true);
      images.resetImages();

      // This timeout allows the success state to be visible before redirecting to the result.
      setTimeout(() => {
        const targetId = createdListing?.id;
        navigate(targetId ? `/listing/${targetId}` : "/my-listings");
      }, SUCCESS_REDIRECT_DELAY_MS);
    } catch (error) {
      setSubmitError(error.message || "אירעה שגיאה בתהליך הפרסום");
    } finally {
      setIsSubmitting(false);
    }
  };

  // This return statement renders the initial category selection view for the user.
  if (!form.selectedCategory) {
    return (
      <CategoryPicker
        categories={categories}
        loading={categoriesLoading}
        error={categoriesError}
        onSelect={handleCategorySelect}
        title="אני רוצה לפרסם מודעה בלוח…"
        subtitle="בחרו את סוג המודעה שתרצו לפרסם."
      />
    );
  }

  // This return statement renders the structured form interface once a category is active.
  return (
    <ListingForm
      pageTitle={`פרסום מודעה – ${form.selectedCategory.displayName || form.categoryKey}`}
      onBack={handleBackToCategories}
      backLabel="חזרה לבחירת סוג מודעה"
      formState={{
        title: form.title,
        description: form.description,
        price: form.price,
        categoryKey: form.categoryKey,
        categorySpecificValues: form.categorySpecificValues,
      }}
      formHandlers={{
        setTitle: form.setTitle,
        setDescription: form.setDescription,
        setPrice: form.setPrice,
        setCategorySpecificValues: form.setCategorySpecificValues,
      }}
      placeholders={{
        title: form.titlePlaceholder,
        description: form.descriptionPlaceholder,
        price: form.pricePlaceholder,
      }}
      imageState={images}
      imageHandlers={{
        // This handler adapts the native file input event to extract the single file required for the main image.
        onMainImageChange: (event) => images.handleMainImageSelection(event.target.files[0]),

        // This handler clears the currently selected main image file from the preview before upload.
        onRemoveNewMainImage: images.removeNewMainImage,

        // This handler extracts the FileList from the event to process multiple selections for the gallery.
        onAdditionalImagesChange: (event) => images.handleAdditionalImagesSelection(event.target.files),

        // This handler removes a specific image from the list of newly selected gallery photos.
        onRemoveNewAdditionalImage: images.removeNewAdditionalImage,

        // This handler is explicitly empty because there are no existing main images to remove in 'create' mode.
        onRemoveExistingMain: () => {},

        // This handler is provided for interface compatibility but is not used when creating a new listing.
        onRemoveExistingAdditional: images.removeExistingAdditionalImage,
      }}
      existingImages={null}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitError={submitError}
      submitSuccess={submitSuccess}
      successMessage="המודעה פורסמה בהצלחה!"
      submitButtonLabel="פרסום המודעה"
    />
  );
};

export default CreateListingPage;
