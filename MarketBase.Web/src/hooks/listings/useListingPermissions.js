import { useAuth } from "../../context/AuthProvider";

/*
 * This hook manages the permission logic for a specific listing.
 * It determines ownership based on the current user session.
 */
const useListingPermissions = (listing) => {
  const { currentUser } = useAuth();

  // This block returns false instantly if listing data is missing or user is not logged in.
  if (!listing || !currentUser) {
    return { isOwner: false };
  }

  // This variable checks if the current user ID matches the listing seller ID.
  const isOwner = currentUser.id === listing.sellerId;

  return { isOwner };
};

export default useListingPermissions;
