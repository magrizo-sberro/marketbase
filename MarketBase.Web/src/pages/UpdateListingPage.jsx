import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getListingById } from "../services/listingsService";
import useCategories from "../hooks/categories/useCategories";
import useListingForm from "../hooks/listings/useListingForm";
import useListingImages from "../hooks/listings/useListingImages";
import ListingForm from "../components/listing-form/ListingForm";
import LoadingState from "../components/common/LoadingState";
import StatusMessage from "../components/common/StatusMessage";

/*
 * This page facilitates the updating of an existing listing.
 * It fetches the listing data, initializes the form/image hooks, and orchestrates the update submission.
 */
const SUCCESS_REDIRECT_DELAY_MS = 2000;

const UpdateListingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [isLoadingListing, setLoadingListing] = useState(true);
  const [listingError, setListingError] = useState(null);

  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // This hook fetches available categories to ensure we have the correct metadata for the form.
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();

  // This hook manages the form state, initialized with the fetched listing data.
  const form = useListingForm({
    initialListing: listing,
    mode: "update",
    categories: categories,
  });

  // This hook manages the image state, including tracking the existing main and gallery images.
  const images = useListingImages({
    pathPrefix: form.categoryKey ? `listings/${form.categoryKey}` : "",
    initialExistingUrls: listing?.additionalImageUrls,
    initialMainUrl: listing?.mainImageUrl,
  });

  // This effect fetches the listing data by ID when the component mounts.
  useEffect(() => {
    const loadListing = async () => {
      try {
        setLoadingListing(true);
        setListingError(null);

        const data = await getListingById(id);
        setListing(data);
      } catch (error) {
        setListing(null);
        setListingError(error.message);
      } finally {
        setLoadingListing(false);
      }
    };

    if (id) loadListing();
  }, [id]);

  // This effect clears local error states when the user interacts with the images.
  useEffect(() => {
    if (images.mainImageFile || images.existingMainUrl) {
      setSubmitError(null);
    }
  }, [images.mainImageFile, images.existingMainUrl]);

  // This function triggers the update process via the form hook.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      setIsSubmitting(true);

      // This delegates the update logic to the form hook which handles uploads and API calls.
      await form.submit(images);

      setSubmitSuccess(true);

      // This timeout navigates back to the listing detail page after a short success delay.
      setTimeout(() => {
        navigate(`/listing/${id}`);
      }, SUCCESS_REDIRECT_DELAY_MS);
    } catch (error) {
      setSubmitError(error.message || "אירעה שגיאה בעת עדכון המודעה.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // This return statement renders loading state while fetching listing or categories.
  if (isLoadingListing || categoriesLoading) {
    return (
      <div className="page-wrapper">
        <div className="page-card" dir="rtl">
          <LoadingState message="טוען פרטי מודעה..." />
        </div>
      </div>
    );
  }

  // This return statement renders error state if data fetching failed.
  if (listingError || categoriesError) {
    return (
      <div className="page-wrapper">
        <div className="page-card" dir="rtl">
          <StatusMessage variant="error">{listingError || categoriesError}</StatusMessage>
        </div>
      </div>
    );
  }

  // This return statement renders a not-found state when no listing exists.
  if (!listing) {
    return (
      <div className="page-wrapper">
        <div className="page-card" dir="rtl">
          <StatusMessage variant="error">המודעה לא נמצאה.</StatusMessage>
        </div>
      </div>
    );
  }

  // This return statement renders the form populated with existing data.
  return (
    <ListingForm
      pageTitle={`עריכת מודעה – ${form.selectedCategory?.displayName || form.categoryKey}`}
      onBack={() => navigate("/my-listings")}
      backLabel="חזרה למודעות שלי"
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

        // This handler removes the existing main image that came from the database.
        onRemoveExistingMain: images.removeExistingMainImage,

        // This handler removes an existing additional image.
        onRemoveExistingAdditional: images.removeExistingAdditionalImage,
      }}
      existingImages={{
        hasExistingMain: !!images.existingMainUrl,
        mainUrl: images.existingMainUrl,
        additionalUrls: images.existingUrls,
      }}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      submitError={submitError}
      submitSuccess={submitSuccess}
      successMessage="המודעה עודכנה בהצלחה!"
      submitButtonLabel="שמירת השינויים"
    />
  );
};

export default UpdateListingPage;
