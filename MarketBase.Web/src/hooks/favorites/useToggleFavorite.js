import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthProvider";
import {
  checkFavoriteStatus,
  addFavorite,
  removeFavorite
} from "../../services/favoritesService";

/*
 * This hook manages the logic for adding/removing a listing from favorites.
 * It handles the API requests and updates the UI state (heart icon and like counter).
 */
const useToggleFavorite = (listingId, setLikesCount) => {
  const { currentUser } = useAuth();

  const [isFavorite, setIsFavorite] = useState(false);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  // This effect checks the initial favorite status from the server when the component mounts.
  useEffect(() => {
    const checkStatus = async () => {
      if (!currentUser || !listingId) {
        setIsFavorite(false);
        return;
      }

      try {
        const data = await checkFavoriteStatus(listingId);
        setIsFavorite(data.isFavorite);
      } catch {
        // Ignore initial status errors to avoid noisy UI and logs.
      }

    };

    checkStatus();
  }, [currentUser, listingId]);

  // This function toggles the favorite state when the user clicks the heart icon.
  const toggleFavorite = async () => {
    if (!currentUser) {
      setError("יש להתחבר כדי לשמור מודעות.");
      return;
    }

    // Prevent multiple simultaneous requests.
    if (isBusy || !listingId) return;

    try {
      setIsBusy(true);
      setError("");

      if (isFavorite) {
        await removeFavorite(listingId);
      } else {
        await addFavorite(listingId);
      }

      // Update the heart icon.
      setIsFavorite(!isFavorite);

      // Update the total likes count.
      if (setLikesCount) {
        setLikesCount((prev) => (isFavorite ? Math.max(0, prev - 1) : prev + 1));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  // Returns the current favorite status, the toggle handler, and processing states.
  return { isFavorite, toggleFavorite, error, isBusy };
};

export default useToggleFavorite;
