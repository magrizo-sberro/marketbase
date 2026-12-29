import { useEffect, useMemo, useState, useCallback } from "react";
import { auth } from "../../firebase";
import { createListing, updateListing } from "../../services/listingsService";
import { getCategoryConfig, buildCategorySpecificPayload } from "../../config/categories";

const DEFAULT_TITLE_PLACEHOLDER = "כותרת קצרה וברורה למודעה";
const DEFAULT_DESCRIPTION_PLACEHOLDER = "פרטים נוספים על המוצר…";
const DEFAULT_PRICE_PLACEHOLDER = "מחיר המוצר";

// This helper function normalizes the initial form values.
const buildInitialValues = (listing) => ({
  title: listing?.title ?? "",
  description: listing?.description ?? "",
  price: listing?.price != null && listing.price !== "" ? String(listing.price) : "",
  categorySpecificValues: listing ?? {},
});

// This helper function parses a numeric price safely (keeps "0" valid).
const parsePrice = (priceText) => {
  const trimmed = (priceText ?? "").trim();
  if (!trimmed) return null;

  const value = Number(trimmed);
  if (Number.isNaN(value)) {
    throw new Error("מחיר אינו תקין.");
  }

  return value;
};

/*
 * This hook manages the state and business logic for the Listing Create/Update form.
 * It handles category selection, data preparation, image coordination, and service communication.
 */
const useListingForm = ({ categories = [], initialListing = null, mode = "create" } = {}) => {
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Memoize initial values to prevent unnecessary recalculations on every render.
  const initialValues = useMemo(() => buildInitialValues(initialListing), [initialListing]);

  const [title, setTitle] = useState(initialValues.title);
  const [description, setDescription] = useState(initialValues.description);
  const [price, setPrice] = useState(initialValues.price);
  const [categorySpecificValues, setCategorySpecificValues] = useState(initialValues.categorySpecificValues);


  // This effect syncs the local form state whenever the initial listing changes.
  useEffect(() => {
    setTitle(initialValues.title);
    setDescription(initialValues.description);
    setPrice(initialValues.price);
    setCategorySpecificValues(initialValues.categorySpecificValues);
  }, [initialValues]);

  /*
   * This effect resets the selected category when switching listing/mode,
   * allowing the category auto-resolution effect to run correctly.
   */
  useEffect(() => {
    setSelectedCategory(null);
  }, [initialListing?.categoryId, mode]);


  // This effect automatically selects the correct category object when editing an existing listing.
  useEffect(() => {
    if (!initialListing || categories.length === 0 || selectedCategory) {
      return;
    }

    const matched = categories.find((category) => category.id === initialListing.categoryId);
    if (matched) {
      setSelectedCategory(matched);
    }
  }, [categories, initialListing, selectedCategory]);

  // This function resets the form fields to their initial state.
  const resetForm = useCallback(() => {
    setTitle(initialValues.title);
    setDescription(initialValues.description);
    setPrice(initialValues.price);
    setCategorySpecificValues(initialValues.categorySpecificValues);
  }, [initialValues]);

  // This handler updates the selected category and resets the form in create mode.
  const handleCategorySelect = useCallback((category) => {
    setSelectedCategory(category);
    if (mode === "create") {
      resetForm();
    }
  }, [mode, resetForm]);

  const categoryKey = selectedCategory?.categoryKey ?? null;

  // This value retrieves the title placeholder from category configuration with a fallback.
  const titlePlaceholder = useMemo(() => {
    const config = getCategoryConfig(categoryKey);
    return config?.titlePlaceholder || DEFAULT_TITLE_PLACEHOLDER;
  }, [categoryKey]);

  // This value retrieves the description placeholder from category configuration with a fallback.
  const descriptionPlaceholder = useMemo(() => {
    const config = getCategoryConfig(categoryKey);
    return config?.descriptionPlaceholder || DEFAULT_DESCRIPTION_PLACEHOLDER;
  }, [categoryKey]);

 // This value retrieves the price placeholder from category configuration with a fallback.
  const pricePlaceholder = useMemo(() => {
    const config = getCategoryConfig(categoryKey);
    return config?.pricePlaceholder?.placeholder || DEFAULT_PRICE_PLACEHOLDER;
  }, [categoryKey]);


  /*
   * This function orchestrates the submission process:
   * validations, uploads, payload building, and API calls.
   */
  const submit = useCallback(async (imageHook) => {
    if (!selectedCategory) throw new Error("יש לבחור קטגוריה.");
    if (!auth.currentUser) throw new Error("יש להתחבר כדי לפרסם מודעה.");

    let mainImageUrl = imageHook?.existingMainUrl ?? null;

    if (imageHook?.mainImageFile) {
      mainImageUrl = await imageHook.uploadMainImage();
    }

    if (!mainImageUrl) {
      throw new Error("חובה להעלות תמונה ראשית.");
    }

    let additionalImageUrls = [...(imageHook?.existingUrls || [])];

    if (Array.isArray(imageHook?.additionalImageFiles) && imageHook.additionalImageFiles.length > 0) {
      const newUrls = await imageHook.uploadAdditionalImages();
      additionalImageUrls = [...additionalImageUrls, ...newUrls];
    }

    const specificPayload = buildCategorySpecificPayload(selectedCategory.categoryKey, categorySpecificValues);

    const payload = {
      categoryId: selectedCategory.id,
      title,
      description,
      price: parsePrice(price),
      mainImageUrl,
      additionalImageUrls,
      ...specificPayload,
    };

    if (mode === "update" && initialListing?.id) {
      return await updateListing(initialListing.id, payload);
    }

    return await createListing(payload);
  }, [selectedCategory, title, description, price, categorySpecificValues, mode, initialListing?.id]);

  // Returns all form state, handlers, and the unified submit function.
  return {
    selectedCategory,
    setSelectedCategory,
    categoryKey,

    title,
    setTitle,
    description,
    setDescription,
    price,
    setPrice,

    categorySpecificValues,
    setCategorySpecificValues,

    titlePlaceholder,
    descriptionPlaceholder,
    pricePlaceholder,

    handleCategorySelect,
    resetForm,
    submit,
  };
};

export default useListingForm;