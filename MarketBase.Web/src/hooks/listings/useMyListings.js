import { useState, useCallback, useEffect } from "react";
import { getMyListings, deleteListing } from "../../services/listingsService";
import usePaginationAndSort from "../common/usePaginationAndSort";

/*
 * This hook manages the logic for the "My Listings" page.
 * It handles data fetching, pagination, sorting, and the deletion of listings.
 */
const useMyListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const {
    page,
    setPage,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    totalPages,
    totalCount,
    getBaseParams,
    setResponseMeta
  } = usePaginationAndSort();

  /*
   * This function fetches the current user's listings based on the active pagination and sort state.
   * It updates the local state and synchronizes pagination metadata.
   */
  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = getBaseParams();
      const data = await getMyListings(params);

      setListings(data.items || []);
      setResponseMeta(data);
    } catch (err) {
      setError(err?.message || "לא ניתן לטעון את המודעות שלך.");
    } finally {
      setLoading(false);
    }
  }, [getBaseParams, setResponseMeta]);

 
  // This effect triggers a data refresh whenever pagination or sort state changes.  
  useEffect(() => {
    fetchListings();
  }, [page, sortBy, sortOrder, fetchListings]);


  // This function deletes a listing and refreshes the list upon success.
  const handleDelete = useCallback(async (listingId) => {
    setDeletingId(listingId);
    setError("");

    try {
      await deleteListing(listingId);
      await fetchListings();
      return true;
    } catch (err) {
      setError(err?.message || "לא ניתן למחוק את המודעה.");
      return false;
    } finally {
      setDeletingId(null);
    }
  }, [fetchListings]);

  
  // This function updates both sort field and sort order.
  const handleSortChange = useCallback((newSort, newOrder) => {
    setSortBy(newSort);
    setSortOrder(newOrder);
  }, [setSortBy, setSortOrder]);

  // Returns the list data, actions, and mapped props for UI components.
  return {
    listings,
    loading,
    error,
    deletingId,
    deleteListing: handleDelete,
    refresh: fetchListings,
    currentPage: page,
    totalPages,
    totalCount,
    onPageChange: setPage,
    currentSort: sortBy,
    currentOrder: sortOrder,
    onSortChange: handleSortChange
  };
};

export default useMyListings;