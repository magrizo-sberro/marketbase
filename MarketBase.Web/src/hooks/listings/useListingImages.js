import { useState, useEffect } from "react";
import useImageSelection from "../images/useImageSelection";
import useImageUpload from "../images/useImageUpload";
import { DEFAULT_MAX_IMAGES, BYTES_PER_MB } from "../../utils/imageUtils";

// This constant prevents creating a new array instance on every render.
const EMPTY_ARRAY = [];

/*
 * This hook acts as the main orchestrator for listing images.
 * It combines the selection and upload hooks into a unified interface for the UI.
 */
const useListingImages = ({
  pathPrefix = "",
  maxSizeBytes = BYTES_PER_MB,
  maxAdditionalImages = DEFAULT_MAX_IMAGES,
  initialExistingUrls = EMPTY_ARRAY,
  initialMainUrl = null
} = {}) => {
  const [existingMainUrl, setExistingMainUrl] = useState(initialMainUrl);

  const selection = useImageSelection(
    initialExistingUrls,
    maxAdditionalImages,
    maxSizeBytes
  );

  const upload = useImageUpload(pathPrefix, maxSizeBytes);

  // This effect syncs the existing main URL when the prop changes.
  useEffect(() => {
    setExistingMainUrl(initialMainUrl);
  }, [initialMainUrl]);

  // This value exposes a single error source to the UI.
  const combinedError = selection.error || upload.uploadError;

  // This function clears errors from both internal hooks.
  const clearError = () => {
    selection.setError("");
    upload.setUploadError("");
  };

  // This function uploads the selected main image.
  const handleUploadMain = () => {
    if (!pathPrefix) throw new Error("יש לבחור קטגוריה.");
    return upload.uploadMain(selection.mainImageFile);
  };

  // This function uploads the selected additional images.
  const handleUploadAdditional = () => {
    if (!pathPrefix) throw new Error("יש לבחור קטגוריה.");
    return upload.uploadAdditional(selection.additionalImageFiles);
  };

  // This function removes the existing main image from the view.
  const removeExistingMainImage = () => {
    setExistingMainUrl(null);
  };

  // This function resets all image states (both new and existing).
  const resetImages = () => {
    selection.resetSelection();
    setExistingMainUrl(initialMainUrl);
    clearError();
  };

  return {
    maxAdditionalImages,
    mainImageFile: selection.mainImageFile,
    additionalImageFiles: selection.additionalImageFiles,
    existingUrls: selection.existingUrls,
    wasSelectionSliced: selection.wasSelectionSliced,
    existingMainUrl,

    isUploadingMain: upload.isUploadingMain,
    isUploadingAdditional: upload.isUploadingAdditional,
    uploadError: combinedError,

    handleMainImageSelection: selection.handleMainImageSelection,
    removeNewMainImage: selection.removeMainImage,
    handleAdditionalImagesSelection: selection.handleAdditionalImagesSelection,
    removeNewAdditionalImage: selection.removeAdditionalImage,
    removeExistingAdditionalImage: selection.removeExistingUrl,
    removeExistingMainImage,

    resetImages,
    clearUploadError: clearError,

    uploadMainImage: handleUploadMain,
    uploadAdditionalImages: handleUploadAdditional,
  };
};

export default useListingImages;
