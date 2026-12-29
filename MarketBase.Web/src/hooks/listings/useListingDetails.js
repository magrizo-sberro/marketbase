import { useState, useEffect } from "react";
import { getListingById } from "../../services/listingsService";

/*
 * This hook fetches and manages the full details of a specific listing.
 * It relies on the listing payload to provide categoryKey for category-specific UI rendering.
 */
const useListingDetails = (id) => {
  const [listing, setListing] = useState(null);
  const [resolvedCategoryKey, setResolvedCategoryKey] = useState(null);
  const [likesCount, setLikesCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /*
   * This effect loads listing details whenever the route id changes.
   * It avoids calling the API when the id is missing.
   */
  useEffect(() => {
    if (!id) {
      setListing(null);
      setResolvedCategoryKey(null);
      setLikesCount(0);
      setLoading(false);
      setError(null);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError(null);

      try {
        const listingData = await getListingById(id);

        setListing(listingData);
        setLikesCount(listingData?.likesCount ?? 0);

        // This value is expected to exist on the listing payload (e.g., "cars").
        setResolvedCategoryKey(listingData?.categoryKey ?? null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  // Returns the listing payload, resolved category key, and likes state for UI updates.
  return {
    listing,
    loading,
    error,
    resolvedCategoryKey,
    likesCount,
    setLikesCount,
  };
};

export default useListingDetails;
