import React from "react";
import BackButton from "../common/BackButton";
import DynamicFilters from "./DynamicFilters";
import SortControl from "../common/SortControl";
import ListingPreviewCard from "../listing-display/ListingPreviewCard";
import PageNavigation from "../common/PageNavigation";
import LoadingState from "../common/LoadingState";
import StatusMessage from "../common/StatusMessage";
import "./CategoryListingView.css";

/*
 * This component renders the filtered list of listings within a specific category.
 * It manages the display of filters, sorting controls, and the results list.
 */
const CategoryListingView = ({ category, onBack, listings, loading, error, totalCount, currentPage, 
  totalPages, filters, onFilterChange, onApplyFilters,
  sortBy, sortOrder, onSortChange, onListingClick }) => {

  // Renders the main content area including loading, error, and results list.
  const renderListingsGrid = () => {
    // Displays a centered spinner while fetching listings.
    if (loading) {
      return (
        <div className="loading-wrapper-centered">
          <LoadingState message="טוען מודעות..." />
        </div>
      );
    }

    // Displays error feedback if the fetch fails.
    if (error) {
      return <StatusMessage variant="error">{error}</StatusMessage>;
    }

    // Displays an empty state message if no results match the filters.
    if (!listings.length) {
      return <p className="section-desc">לא נמצאו תוצאות.</p>;
    }

    // Renders the list of cards and pagination controls.
    return (
      <>
        <div className="home-listings-list">
          {listings.map((listing) => (
            <ListingPreviewCard
              key={listing.id || listing._id}
              listing={listing}
              categoryKey={category.categoryKey}
              onClick={() => onListingClick(listing.id || listing._id)}
            />
          ))}
        </div>

        <PageNavigation
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onApplyFilters}
        />
      </>
    );
  };

  return (
    <>
      {/* Navigation and title section. */}
      <div className="action-bar-top">
        <BackButton onClick={onBack} className="btn-back-width">
          חזרה לקטגוריות
        </BackButton>
      </div>

      <h1 className="page-title">
        קטגוריה: <span>{category.displayName}</span>
      </h1>

      {/* Search and filter section. */}
      <div className="filters-container">
        <DynamicFilters
          categoryKey={category.categoryKey}
          filters={filters}
          onFilterChange={onFilterChange}
        />

        <div className="search-button-container">
          <button className="btn-primary" onClick={() => onApplyFilters(1)}>
            חפש מודעות
          </button>
        </div>
      </div>

      {/* Results header with count and sort controls. */}
      <div className="sort-bar-container">
        <span className="results-count-text">נמצאו {totalCount} מודעות</span>
        <SortControl
          currentSort={sortBy}
          currentOrder={sortOrder}
          onSortChange={onSortChange}
        />
      </div>

      {/* Main results display area. */}
      {renderListingsGrid()}
    </>
  );
};

export default CategoryListingView;
