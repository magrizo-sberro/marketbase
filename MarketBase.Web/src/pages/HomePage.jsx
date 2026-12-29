import React, { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import useListingSearch from "../hooks/listings/useListingSearch";
import useCategories from "../hooks/categories/useCategories";
import CategoryPicker from "../components/common/CategoryPicker";
import CategoryListingView from "../components/home/CategoryListingView";

/*
 * This page manages the main entry point of the application and the initial category selection process.
 * It coordinates between the visual category picker and the dynamic listings view based on user choice.
 */
const HomePage = () => {
  const { currentUser } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState(null);

  // This hook manages the retrieval and state of listing categories from the service layer.
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();

  // This hook manages the shared search logic and pagination state for the listings.
  const searchLogic = useListingSearch();

  // This function handles the category selection and initiates the search logic using the category id.
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    searchLogic.resetSearch();
    searchLogic.search(category.id, { page: 1, filters: {} });
  };

  // This function resets the selected category and returns the user to the main category picker view.
  const handleBack = () => {
    setSelectedCategory(null);
    searchLogic.resetSearch();
  };

  // This function updates specific filter values within the shared search hook state.
  const handleFilterChange = (name, value) => {
    searchLogic.setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // This function applies the current filters and triggers a fresh search request for the current category.
  const handleApplyFilters = (pageOverride) => {
    const page = typeof pageOverride === "number" ? pageOverride : 1;
    searchLogic.search(selectedCategory.id, { page });
    if (page > 1) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // This function updates the sorting parameters and refreshes the listing data via the search hook.
  const handleSortChange = (sortBy, sortOrder) => {
    searchLogic.onSortChange(sortBy, sortOrder);
  };

  // This function opens the detailed view of a specific listing in a new browser tab for convenience.
  const handleListingClick = (id) => {
    window.open(`/listing/${id}`, "_blank", "noopener,noreferrer");
  };

  const heading = currentUser
    ? `ברוך הבא, ${currentUser.fullName || "משתמש"}`
    : "ברוכים הבאים ל-MarketBase";

  const subheading = currentUser
    ? "כאן תוכל לדפדף במודעות קיימות ולנהל את כל המודעות שלך."
    : "התחבר עם חשבון Google כדי להתחיל לפרסם מודעות ולנהל אותן במקום אחד מסודר.";

  // This return statement renders the category selection screen when no category is active.
  if (!selectedCategory) {
    return (
      <CategoryPicker
        categories={categories}
        loading={categoriesLoading}
        error={categoriesError}
        onSelect={handleCategorySelect}
        title={heading}
        subtitle={subheading}
      />
    );
  }

  // This return statement renders the detailed listings view once a specific category is selected.
  return (
    <div className="page-wrapper">
      <div className="page-card" dir="rtl">
        <CategoryListingView
          category={selectedCategory}
          onBack={handleBack}
          listings={searchLogic.listings}
          loading={searchLogic.loading}
          error={searchLogic.error}
          totalCount={searchLogic.totalCount}
          currentPage={searchLogic.currentPage}
          totalPages={searchLogic.totalPages}
          filters={searchLogic.filters}
          onFilterChange={handleFilterChange}
          onApplyFilters={handleApplyFilters}
          sortBy={searchLogic.sortBy}
          sortOrder={searchLogic.sortOrder}
          onSortChange={handleSortChange}
          onPageChange={searchLogic.onPageChange}
          onListingClick={handleListingClick}
        />
      </div>
    </div>
  );
};

export default HomePage;
