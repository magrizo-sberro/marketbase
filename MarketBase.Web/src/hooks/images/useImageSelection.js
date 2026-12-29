import { useState, useCallback } from "react";
import { DEFAULT_MAX_IMAGES, normalizeFileSelection, validateImageFile } from "../../utils/imageUtils";

const EMPTY_ARRAY = [];

/*
 * This hook handles the user interaction part of selecting images.
 * It manages the local state for files, enforces limits (like max 4 images),
 * and validates file types/sizes prior to any upload attempt.
 */

const useImageSelection = (
  initialExistingUrls = EMPTY_ARRAY,
  maxAdditionalImages = DEFAULT_MAX_IMAGES,
  maxSizeBytes
) => {
  const [mainImageFile, setMainImageFile] = useState(null);
  const [additionalImageFiles, setAdditionalImageFiles] = useState([]);
  const [previousInitialUrls, setPreviousInitialUrls] = useState(initialExistingUrls);
  const [existingUrls, setExistingUrls] = useState(initialExistingUrls);

  const [error, setError] = useState("");
  const [wasSelectionSliced, setWasSelectionSliced] = useState(false);

  // This helper function compares two string arrays by value.
  const areUrlArraysEqual = (a = [], b = []) => {
    if (a === b) return true;
    if (a.length !== b.length) return false;

    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }

    return true;
  };

  /*
   * If the parent component updates the list of existing images (for example, after data fetching),
   * ensure local state stays in sync with the prop.
   */
  if (previousInitialUrls !== initialExistingUrls) {
    setPreviousInitialUrls(initialExistingUrls);
    setExistingUrls((prev) =>
      areUrlArraysEqual(prev, initialExistingUrls) ? prev : initialExistingUrls
    );
    setWasSelectionSliced(false);
  }

  // A helper to clear everything, useful when closing the form or switching modes.
  const resetSelection = useCallback(() => {
    setMainImageFile(null);
    setAdditionalImageFiles([]);
    setExistingUrls(initialExistingUrls);
    setError("");
    setWasSelectionSliced(false);
  }, [initialExistingUrls]);

  // Main Image Logic (Cover photo).

  const handleMainImageSelection = useCallback(
    (file) => {
      // Always clear old errors when the user tries a new action to avoid confusion.
      setError("");

      if (!file) return;

      /*
       * Validate the file immediately upon selection.
       * If the file is too big or not an image, validateImageFile throws an error.
       * Catch that error here and display it to the user instead of setting the file.
       */
      try {
        validateImageFile(file, maxSizeBytes);
        setMainImageFile(file);
      } catch (err) {
        setError(err?.message || "");
      }
    },
    [maxSizeBytes]
  );

  const removeMainImage = useCallback(() => setMainImageFile(null), []);

  // Additional Images Logic (Gallery photos).

  const handleAdditionalImagesSelection = useCallback(
    (files) => {
      setError("");
      setWasSelectionSliced(false);

      // Convert whatever the user dropped (single file or list) into a standard array.
      const newFiles = normalizeFileSelection(files);

      if (newFiles.length === 0) return;

      setAdditionalImageFiles((prev) => {
        // Calculate how many spots are left in the gallery based on current items.
        const currentTotal = (existingUrls?.length || 0) + prev.length;
        const remainingSlots = maxAdditionalImages - currentTotal;

        // If the gallery is already full, additional files cannot be added.
        if (remainingSlots <= 0) {
          setWasSelectionSliced(true);
          return prev;
        }

        /*
         * If the user attempts to add more files than available slots,
         * mark it as sliced to show a warning later, and only accept the files that fit.
         */
        if (newFiles.length > remainingSlots) {
          setWasSelectionSliced(true);
        }

        const filesToAdd = newFiles.slice(0, remainingSlots);

        // Validate the new batch. If even one file is invalid, cancel the entire addition.
        try {
          filesToAdd.forEach((file) => validateImageFile(file, maxSizeBytes));
        } catch (err) {
          setError(err?.message || "");
          return prev;
        }

        return [...prev, ...filesToAdd];
      });
    },
    [maxAdditionalImages, maxSizeBytes, existingUrls]
  );

  const removeAdditionalImage = useCallback(
    (index) => {
      setAdditionalImageFiles((prev) => {
        const newList = prev.filter((_, i) => i !== index);

        // If removing an image brings the count back under the limit, hide the warning.
        if ((existingUrls?.length || 0) + newList.length < maxAdditionalImages) {
          setWasSelectionSliced(false);
        }

        return newList;
      });
    },
    [maxAdditionalImages, existingUrls]
  );

  const removeExistingUrl = useCallback((urlToRemove) => {
    setExistingUrls((prev) => prev.filter((url) => url !== urlToRemove));
  }, []);

  // Returns the current selection state and functions to add/remove files.
  return {
    mainImageFile,
    additionalImageFiles,
    existingUrls,

    // Standardized name (consistent with other hooks).
    error,
    setError,

    // Backward compatible aliases.
    selectionError: error,
    setSelectionError: setError,

    wasSelectionSliced,
    resetSelection,
    handleMainImageSelection,
    removeMainImage,
    handleAdditionalImagesSelection,
    removeAdditionalImage,
    removeExistingUrl,
  };
};

export default useImageSelection;
