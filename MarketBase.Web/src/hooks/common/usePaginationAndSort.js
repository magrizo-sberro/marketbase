import { useState, useCallback } from "react";

/*
 * This hook manages the shared state for pagination and sorting.
 * It provides a centralized way to handle page numbers, sort fields, and API metadata.
 */
const usePaginationAndSort = (defaultPageSize = 12) => {
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");

  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  /*
   * This function constructs the URLSearchParams for the API request.
   * It uses useCallback to maintain a stable reference and prevent unnecessary re-renders.
   * Note: It handles only base params (page, sort), not specific filters.
   */
  const getBaseParams = useCallback((overrides = {}) => {
    const targetPage = overrides.page ?? page;
    const targetSort = overrides.sortBy ?? sortBy;
    const targetOrder = overrides.sortOrder ?? sortOrder;

    const params = new URLSearchParams();
    params.set("page", targetPage.toString());
    params.set("pageSize", defaultPageSize.toString());
    params.set("sortBy", targetSort);
    params.set("sortOrder", targetOrder);

    return params;
  }, [page, sortBy, sortOrder, defaultPageSize]);

  // This function updates the metadata (total pages/count) from the API response.
  const setResponseMeta = useCallback((data) => {
    setTotalPages(data?.totalPages || 0);
    setTotalCount(data?.totalCount || 0);
  }, []);

  // This function resets the pagination and sorting state to their defaults.
  const resetState = useCallback(() => {
    setPage(1);
    setSortBy("date");
    setSortOrder("desc");
    setTotalPages(0);
    setTotalCount(0);
  }, []);

  // Returns the state and setters for pagination/sorting, along with helper functions.
  return {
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
  };
};

export default usePaginationAndSort;
