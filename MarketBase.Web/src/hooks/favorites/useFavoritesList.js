import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthProvider";
import { getMyFavorites } from "../../services/favoritesService";
import usePaginationAndSort from "../common/usePaginationAndSort";

/*
 * This hook fetches and manages the list of the user's favorite listings.
 * It integrates with the shared pagination logic to handle page and sort changes.
 */
const useFavoritesList = () => {
  const { currentUser } = useAuth();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Use the centralized pagination and sort hook.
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
   * This function performs the API call to fetch favorites.
   * It relies on getBaseParams to construct the query string (page, sort).
   */
  const loadFavorites = useCallback(async () => {
    // If no user is logged in, we can't fetch favorites.
    if (!currentUser) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = getBaseParams();
      const data = await getMyFavorites(params);

      setFavorites(data.items || []);
      setResponseMeta(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentUser, getBaseParams, setResponseMeta]);

  /*
   * This effect triggers a data refresh whenever the pagination or sort state changes.
   */
  useEffect(() => {
    loadFavorites();
  }, [page, sortBy, sortOrder, loadFavorites]);

  /*
   * This callback adapts the sort change event for the UI component.
   * It updates both sort field and order in one go.
   */
  const handleSortChange = useCallback((newSort, newOrder) => {
    setSortBy(newSort);
    setSortOrder(newOrder);
  }, [setSortBy, setSortOrder]);

  // Returns the favorites list, loading state, and mapped props for UI components.
  return {
    // Data state and actions.
    favorites,
    loading,
    error,
    refresh: loadFavorites,
    totalCount,

    // Pagination data and handlers.
    currentPage: page,
    totalPages,
    onPageChange: setPage,

    // Sorting configuration and handlers.
    currentSort: sortBy,
    currentOrder: sortOrder,
    onSortChange: handleSortChange
  };
};

export default useFavoritesList;
