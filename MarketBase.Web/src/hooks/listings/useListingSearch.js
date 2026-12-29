import { useState, useCallback } from "react";
import { searchListings } from "../../services/listingsService";
import usePaginationAndSort from "../common/usePaginationAndSort";

/*
 * This hook manages the search logic for listings.
 * It handles data fetching, filtering, pagination state, and sorting options.
 */
const useListingSearch = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [filters, setFilters] = useState({});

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
    setResponseMeta,
    resetState
  } = usePaginationAndSort();

  /*
   * This function executes the search request against the API.
   * It determines the effective parameters by merging current state with any provided overrides.
   */
  const executeSearch = useCallback(
    async (categoryId, paramsOverride = {}) => {
      if (!categoryId) return;

      const isNewCategory = categoryId !== activeCategoryId;

      const pageToUse = paramsOverride.page ?? (isNewCategory ? 1 : page);
      const sortToUse = paramsOverride.sortBy ?? sortBy;
      const orderToUse = paramsOverride.sortOrder ?? sortOrder;
      const filtersToUse = paramsOverride.filters ?? filters;

      try {
        setLoading(true);
        setError("");

        const params = getBaseParams({
          page: pageToUse,
          sortBy: sortToUse,
          sortOrder: orderToUse
        });

        params.set("categoryId", categoryId);

        Object.entries(filtersToUse).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== "") {
            params.set(key, val.toString());
          }
        });

        const data = await searchListings(params);

        setListings(data.items || []);
        setResponseMeta(data);

        setActiveCategoryId(categoryId);
        setPage(pageToUse);

        if (paramsOverride.sortBy !== undefined) {
          setSortBy(sortToUse);
        }

        if (paramsOverride.sortOrder !== undefined) {
          setSortOrder(orderToUse);
        }

        if (paramsOverride.filters !== undefined) {
          setFilters(filtersToUse);
        }
      } catch (err) {
        setError(err?.message || "לא ניתן לבצע חיפוש.");
        setListings([]);
      } finally {
        setLoading(false);
      }
    },
    [
      activeCategoryId,
      page,
      sortBy,
      sortOrder,
      filters,
      getBaseParams,
      setResponseMeta,
      setPage,
      setSortBy,
      setSortOrder
    ]
  );

  // This function triggers a search when the user changes the page.
  const handlePageChange = useCallback(
    (newPage) => {
      if (!activeCategoryId) return;

      setPage(newPage);
      executeSearch(activeCategoryId, { page: newPage });
    },
    [activeCategoryId, executeSearch, setPage]
  );

  /*
   * This function triggers a search when the user changes the sort configuration.
   * It resets pagination to the first page to ensure valid results.
   */
  const handleSortChange = useCallback(
    (newSortBy, newSortOrder) => {
      if (!activeCategoryId) return;

      setSortBy(newSortBy);
      setSortOrder(newSortOrder);
      setPage(1);

      executeSearch(activeCategoryId, { sortBy: newSortBy, sortOrder: newSortOrder, page: 1 });
    },
    [activeCategoryId, executeSearch, setSortBy, setSortOrder, setPage]
  );

  // This function resets all search data, filters, and pagination to their initial state.
  const resetSearch = useCallback(() => {
    setListings([]);
    setFilters({});
    setActiveCategoryId(null);
    setLoading(false);
    setError("");
    resetState();
  }, [resetState]);

  // Returns the search results, active filters, and mapped props for UI components.
  return {
    listings,
    loading,
    error,
    filters,
    setFilters,
    search: executeSearch,
    resetSearch,
    currentPage: page,
    totalPages,
    totalCount,
    sortBy,
    sortOrder,
    onPageChange: handlePageChange,
    onSortChange: handleSortChange
  };
};

export default useListingSearch;
