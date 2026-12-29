using System;
using System.Collections.Generic;
using System.Linq;

namespace MarketBase.Api.Handlers.Listings
{
    /*
     * This file validates listing image URLs and enforces image count limits.
     * Validation failures are reported via ArgumentException so controllers can return a 400 response.
     */
    public static class ListingImageValidator
    {
        // This constant defines the maximum number of additional images allowed per listing.
        private const int MaxAdditionalImages = 4;
        private const string FirebaseStorageHost = "firebasestorage.googleapis.com";
        private const string BucketPathMarker = "/b/";
        private const string ObjectPathMarker = "/o/";
        private const int MarkerLength = 3;

        /*
         * This function validates image URLs for listing creation.
         * It requires a main image URL and validates all provided URLs as Firebase Storage links.
         */
        public static void ValidateForCreate(string mainImageUrl, List<string>? additionalImageUrls)
        {
            if (string.IsNullOrWhiteSpace(mainImageUrl))
            {
                throw new ArgumentException("חובה להעלות תמונה ראשית.");
            }

            if (!IsFirebaseStorageUrl(mainImageUrl))
            {
                throw new ArgumentException("התמונה הראשית אינה תקינה (חייבת להיות מ-Firebase).");
            }

            if (additionalImageUrls == null)
            {
                return;
            }

            if (additionalImageUrls.Count > MaxAdditionalImages)
            {
                throw new ArgumentException($"ניתן להעלות עד {MaxAdditionalImages} תמונות נוספות בלבד.");
            }

            if (additionalImageUrls.Any(string.IsNullOrWhiteSpace))
            {
                throw new ArgumentException("רשימת התמונות הנוספות מכילה ערכים ריקים.");
            }

            if (additionalImageUrls.Any(url => !IsFirebaseStorageUrl(url)))
            {
                throw new ArgumentException("אחת או יותר מהתמונות הנוספות אינן תקינות.");
            }
        }

        public static void ValidateForCreate(string mainImageUrl, List<string>? additionalImageUrls, string trustedBucket, string sellerId, string categoryKey)
        {
            ValidateForCreate(mainImageUrl, additionalImageUrls);

            if (!IsTrustedListingImageUrl(mainImageUrl, trustedBucket, BuildMainImagePrefix(categoryKey, sellerId)))
            {
                throw new ArgumentException("התמונה הראשית אינה תקינה.");
            }

            if (additionalImageUrls == null)
            {
                return;
            }

            var additionalImagePrefix = BuildAdditionalImagePrefix(categoryKey, sellerId);
            if (additionalImageUrls.Any(url => !IsTrustedListingImageUrl(url, trustedBucket, additionalImagePrefix)))
            {
                throw new ArgumentException("אחת או יותר מהתמונות הנוספות אינן תקינות.");
            }
        }

        /*
         * This function validates image URLs for listing updates.
         * When a field is provided, it must be valid; when it is null, it is treated as not being updated.
         */
        public static void ValidateForUpdate(string? mainImageUrl, List<string>? additionalImageUrls)
        {
            if (mainImageUrl != null)
            {
                if (string.IsNullOrWhiteSpace(mainImageUrl))
                {
                    throw new ArgumentException("חובה להעלות תמונה ראשית.");
                }

                if (!IsFirebaseStorageUrl(mainImageUrl))
                {
                    throw new ArgumentException("התמונה הראשית אינה תקינה.");
                }
            }

            if (additionalImageUrls != null)
            {
                if (additionalImageUrls.Count > MaxAdditionalImages)
                {
                    throw new ArgumentException($"ניתן להעלות עד {MaxAdditionalImages} תמונות נוספות בלבד.");
                }

                if (additionalImageUrls.Any(string.IsNullOrWhiteSpace))
                {
                    throw new ArgumentException("רשימת התמונות הנוספות מכילה ערכים ריקים.");
                }

                if (additionalImageUrls.Any(url => !IsFirebaseStorageUrl(url)))
                {
                    throw new ArgumentException("אחת או יותר מהתמונות הנוספות אינן תקינות.");
                }
            }
        }

        public static void ValidateForUpdate(string? mainImageUrl, List<string>? additionalImageUrls, string trustedBucket, string sellerId, string categoryKey)
        {
            ValidateForUpdate(mainImageUrl, additionalImageUrls);

            if (mainImageUrl != null && !IsTrustedListingImageUrl(mainImageUrl, trustedBucket, BuildMainImagePrefix(categoryKey, sellerId)))
            {
                throw new ArgumentException("התמונה הראשית אינה תקינה.");
            }

            if (additionalImageUrls != null)
            {
                var additionalImagePrefix = BuildAdditionalImagePrefix(categoryKey, sellerId);
                if (additionalImageUrls.Any(url => !IsTrustedListingImageUrl(url, trustedBucket, additionalImagePrefix)))
                {
                    throw new ArgumentException("אחת או יותר מהתמונות הנוספות אינן תקינות.");
                }
            }
        }

        public static string BuildMainImagePrefix(string categoryKey, string sellerId) => BuildListingImagePrefix(categoryKey, "main", sellerId);

        public static string BuildAdditionalImagePrefix(string categoryKey, string sellerId) => BuildListingImagePrefix(categoryKey, "additional", sellerId);

        public static bool TryGetTrustedObjectName(string url, string trustedBucket, string expectedObjectPrefix, out string objectName)
        {
            objectName = string.Empty;

            if (string.IsNullOrWhiteSpace(trustedBucket) || string.IsNullOrWhiteSpace(expectedObjectPrefix))
            {
                return false;
            }

            if (!TryExtractFirebaseStorageBucketAndObjectName(url, out var bucketName, out var extractedObjectName))
            {
                return false;
            }

            if (!string.Equals(bucketName, trustedBucket, StringComparison.Ordinal))
            {
                return false;
            }

            if (!extractedObjectName.StartsWith(expectedObjectPrefix, StringComparison.Ordinal))
            {
                return false;
            }

            objectName = extractedObjectName;
            return true;
        }

        // This function returns true when the URL matches common Firebase Storage URL patterns.
        private static bool IsFirebaseStorageUrl(string url)
        {
            if (string.IsNullOrWhiteSpace(url))
            {
                return false;
            }

            return url.StartsWith("https://firebasestorage.googleapis.com", StringComparison.OrdinalIgnoreCase)
                   || url.Contains(".appspot.com/o/", StringComparison.OrdinalIgnoreCase);
        }

        private static bool IsTrustedListingImageUrl(string url, string trustedBucket, string expectedObjectPrefix)
        {
            return TryGetTrustedObjectName(url, trustedBucket, expectedObjectPrefix, out _);
        }

        private static string BuildListingImagePrefix(string categoryKey, string imageFolder, string sellerId)
        {
            return $"listings/{categoryKey}/{imageFolder}/{sellerId}/";
        }

        private static bool TryExtractFirebaseStorageBucketAndObjectName(string url, out string bucketName, out string objectName)
        {
            bucketName = string.Empty;
            objectName = string.Empty;

            if (!Uri.TryCreate(url, UriKind.Absolute, out var imageUri))
            {
                return false;
            }

            if (!string.Equals(imageUri.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }

            if (!string.Equals(imageUri.Host, FirebaseStorageHost, StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }

            var urlPath = imageUri.AbsolutePath;
            var bucketMarkerIndex = urlPath.IndexOf(BucketPathMarker, StringComparison.Ordinal);
            if (bucketMarkerIndex < 0)
            {
                return false;
            }

            var bucketNameStartIndex = bucketMarkerIndex + MarkerLength;
            var objectMarkerIndex = urlPath.IndexOf(ObjectPathMarker, bucketNameStartIndex, StringComparison.Ordinal);
            if (objectMarkerIndex < 0 || bucketNameStartIndex >= objectMarkerIndex)
            {
                return false;
            }

            var rawBucketName = urlPath.Substring(bucketNameStartIndex, objectMarkerIndex - bucketNameStartIndex);
            var objectNameStartIndex = objectMarkerIndex + MarkerLength;
            var rawObjectName = urlPath.Substring(objectNameStartIndex);
            if (string.IsNullOrWhiteSpace(rawBucketName) || string.IsNullOrWhiteSpace(rawObjectName))
            {
                return false;
            }

            try
            {
                bucketName = Uri.UnescapeDataString(rawBucketName);
                objectName = Uri.UnescapeDataString(rawObjectName);
            }
            catch (UriFormatException)
            {
                return false;
            }

            return !string.IsNullOrWhiteSpace(bucketName) && !string.IsNullOrWhiteSpace(objectName);
        }
    }
}
