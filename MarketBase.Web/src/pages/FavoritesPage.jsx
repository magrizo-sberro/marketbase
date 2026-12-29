import React from "react";
import useFavoritesList from "../hooks/favorites/useFavoritesList";
import LoadingState from "../components/common/LoadingState";
import StatusMessage from "../components/common/StatusMessage";
import ListingPreviewCard from "../components/listing-display/ListingPreviewCard";
import SortControl from "../components/common/SortControl";
import PageNavigation from "../components/common/PageNavigation";

/*
 * This page displays a comprehensive collection of listings that the user has marked as favorites while browsing.
 * It provides a centralized interface for managing saved interest and facilitates easy navigation to listing details.
 */
const FavoritesPage = () => {
  // This hook provides the data state and handlers for managing the user favorites list.
  const { favorites, loading, error, totalCount, totalPages, currentPage, onPageChange, currentSort,
    currentOrder, onSortChange } = useFavoritesList();


  // This function handles the page transition and ensures the view scrolls back to the top.
  const handlePageChange = (newPage) => {
    onPageChange(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // This function opens the detailed view of a specific listing in a new browser tab.
  const openListingDetails = (listingId) => {
    if (!listingId) return;
    window.open(`/listing/${listingId}`, "_blank", "noopener,noreferrer");
  };

  // This function determines the main content to render based on loading state or data availability.
  const renderContent = () => {
    if (loading) {
      return <LoadingState message="טוען את המודעות שאהבת..." />;
    }

    if (error) {
      return <StatusMessage variant="error">{error}</StatusMessage>;
    }

    // This block displays a helpful message if the favorites list is currently empty.
    if (!favorites || favorites.length === 0) {
      return (
        <StatusMessage variant="info">
          עדיין לא סימנת שום מודעה כאהובה. חזור לדף הבית ולחץ על כפתור הלב במודעות שמעניינות אותך – והן יופיעו כאן
        </StatusMessage>
      );
    }

    // This return statement renders the active list of favorite listings with sorting and pagination.
    return (
      <section>
        <div className="my-listings-top-bar">
          <span className="my-listings-count">
            {totalCount > 0 ? `סה"כ ${totalCount} מודעות` : ""}
          </span>
          <SortControl currentSort={currentSort} currentOrder={currentOrder} onSortChange={onSortChange} />
        </div>

        <div className="home-listings-list">
          {favorites.map((listing) => (
            <ListingPreviewCard
              key={listing.id}
              listing={listing}
              categoryKey={listing.categoryKey}
              onClick={() => openListingDetails(listing.id)}
            />
          ))}
        </div>

        <PageNavigation currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
      </section>
    );
  };

  // This return statement renders the overall page structure including the header and content area.
  return (
    <div className="page-wrapper">
      <div className="page-card" dir="rtl">
        <div className="home-inner">
          <header className="page-header-bordered">
            <h1 className="page-title">מודעות שאהבתי</h1>
            <p className="page-subtitle">
              כאן תוכל לצפות בכל המודעות שסימנת בלייק מתוך דף הבית או עמודי המודעות
            </p>
          </header>

          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default FavoritesPage;
