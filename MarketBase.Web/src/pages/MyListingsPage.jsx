import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import useMyListings from "../hooks/listings/useMyListings";
import MyListingCard from "../components/listing-display/MyListingCard";
import SortControl from "../components/common/SortControl";
import PageNavigation from "../components/common/PageNavigation";
import LoadingState from "../components/common/LoadingState";
import StatusMessage from "../components/common/StatusMessage";

/*
 * This page displays all listings created by the current user with options to edit or delete.
 * It manages the view state including pagination, sorting, and lifecycle actions.
 */
const MyListingsPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // This hook fetches the user's listings and exposes handlers for data manipulation.
  const { listings, loading, error, deletingId, totalCount, totalPages, currentPage, onPageChange,
    currentSort, currentOrder, onSortChange, deleteListing } = useMyListings();

  // This function updates the current page and scrolls to the top of the view.
  const handlePageChange = (newPage) => {
    onPageChange(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // This function updates sorting parameters and resets pagination to the first page.
  const handleSortChange = (newSort, newOrder) => {
    onSortChange(newSort, newOrder);
    onPageChange(1);
  };

  // This function prompts for confirmation before deleting a listing permanently.
  const handleDeleteClick = async (id) => {
    if (window.confirm("למחוק את המודעה לצמיתות?")) {
      await deleteListing(id);
    }
  };

  // This function navigates to the update page for a specific listing.
  const handleEditClick = (listing) => {
    navigate(`/update-listing/${listing.id}`);
  };

  // This function navigates to the public detail view of a listing.
  const handleViewClick = (id) => {
    navigate(`/listing/${id}`);
  };

  // This function determines the content to display based on auth, loading, and data state.
  const renderContent = () => {
    // This block handles unauthenticated access.
    if (!currentUser) {
      return (
        <StatusMessage variant="info">
          כדי לראות את המודעות שלך עליך להתחבר עם חשבון Google.
        </StatusMessage>
      );
    }

    // This block handles the loading state.
    if (loading) {
      return <LoadingState message="טוען את המודעות שלך..." />;
    }

    // This block handles API errors.
    if (error) {
      return <StatusMessage variant="error">{error}</StatusMessage>;
    }

    // This block handles the empty state (user has no listings).
    if (listings.length === 0) {
      return (
        <StatusMessage variant="info">
          עדיין לא פרסמת מודעות. זה הזמן לפרסם את המודעה הראשונה שלך!
        </StatusMessage>
      );
    }

    // This return statement renders the list of listings with sorting and pagination controls.
    return (
      <>
        <div className="my-listings-top-bar">
          <span className="my-listings-count">
            {totalCount > 0 ? `סה"כ ${totalCount} מודעות` : ""}
          </span>
          <SortControl
            currentSort={currentSort}
            currentOrder={currentOrder}
            onSortChange={handleSortChange}
          />
        </div>

        <div className="my-listings-grid">
          {listings.map((listing) => (
            <MyListingCard
              key={listing.id}
              listing={listing}
              onView={handleViewClick}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              isDeleting={deletingId === listing.id}
            />
          ))}
        </div>

        <PageNavigation
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </>
    );
  };

  // This return statement renders the page structure with a consistent header.
  return (
    <div className="page-wrapper">
      <div className="page-card" dir="rtl">
        <header className="page-header-bordered">
          <h1 className="page-title">המודעות שלי</h1>
          <p className="page-subtitle">
            כאן ניתן לנהל, לערוך או למחוק את המודעות שפרסמת בלוח
          </p>
        </header>

        {renderContent()}
      </div>
    </div>
  );
};

export default MyListingsPage;
