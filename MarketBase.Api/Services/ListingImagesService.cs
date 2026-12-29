using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Google.Cloud.Storage.V1;
using MarketBase.Api.Handlers.Listings;
using MarketBase.Api.Models.Listings;
using Microsoft.Extensions.Configuration;

namespace MarketBase.Api.Services
{
    /*
     * This service cleans up listing images from cloud storage.
     * It deletes removed images during updates and deletes all images when a listing is removed.
     */
    public class ListingImagesService
    {
        private readonly StorageClient _storageClient;
        private readonly IConfiguration _configuration;

        private const string StorageBucketConfigKey = "Firebase:StorageBucket";

        public ListingImagesService(StorageClient storageClient, IConfiguration configuration)
        {
            _storageClient = storageClient;
            _configuration = configuration;
        }

        // This function deletes images that exist in the current listing but were removed in the updated listing.
        public async Task DeleteRemovedImagesAsync(ListingBase currentListing, ListingBase updatedListing, string categoryKey)
        {
            var trustedStorageBucket = GetRequiredStorageBucket();
            var currentImages = CollectTrustedListingImages(currentListing, categoryKey, trustedStorageBucket);
            var updatedImageUrls = CollectListingImageUrls(updatedListing);

            var objectNamesToDelete = currentImages
                .Where(image => !updatedImageUrls.Contains(image.Url))
                .Select(image => image.ObjectName)
                .Distinct(StringComparer.Ordinal)
                .ToList();

            await DeleteImagesAsync(objectNamesToDelete, trustedStorageBucket);
        }

        // This function deletes all images referenced by the listing.
        public async Task DeleteAllImagesAsync(ListingBase listing, string categoryKey)
        {
            var trustedStorageBucket = GetRequiredStorageBucket();
            var objectNamesToDelete = CollectTrustedListingImages(listing, categoryKey, trustedStorageBucket)
                .Select(image => image.ObjectName)
                .Distinct(StringComparer.Ordinal)
                .ToList();

            await DeleteImagesAsync(objectNamesToDelete, trustedStorageBucket);
        }

        // This function deletes multiple images in parallel.
        private async Task DeleteImagesAsync(List<string> objectNamesToDelete, string trustedStorageBucket)
        {
            if (objectNamesToDelete.Count == 0)
            {
                return;
            }

            var deleteTasks = objectNamesToDelete.Select(objectName => DeleteImageFromCloudAsync(objectName, trustedStorageBucket));
            await Task.WhenAll(deleteTasks);
        }

        // This function collects all image URLs from a listing, including the main image and additional images.
        private static HashSet<string> CollectListingImageUrls(ListingBase listing)
        {
            var imageUrls = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            if (!string.IsNullOrWhiteSpace(listing.MainImageUrl))
            {
                imageUrls.Add(listing.MainImageUrl);
            }

            if (listing.AdditionalImageUrls == null)
            {
                return imageUrls;
            }

            foreach (var imageUrl in listing.AdditionalImageUrls)
            {
                if (!string.IsNullOrWhiteSpace(imageUrl))
                {
                    imageUrls.Add(imageUrl);
                }
            }

            return imageUrls;
        }

        private List<TrustedListingImage> CollectTrustedListingImages(ListingBase listing, string categoryKey, string trustedStorageBucket)
        {
            var images = new Dictionary<string, TrustedListingImage>(StringComparer.OrdinalIgnoreCase);

            TryAddTrustedImage(images, listing.MainImageUrl, trustedStorageBucket, ListingImageValidator.BuildMainImagePrefix(categoryKey, listing.SellerId));

            if (listing.AdditionalImageUrls != null)
            {
                var additionalImagePrefix = ListingImageValidator.BuildAdditionalImagePrefix(categoryKey, listing.SellerId);
                foreach (var imageUrl in listing.AdditionalImageUrls)
                {
                    TryAddTrustedImage(images, imageUrl, trustedStorageBucket, additionalImagePrefix);
                }
            }

            return images.Values.ToList();
        }

        private static void TryAddTrustedImage(Dictionary<string, TrustedListingImage> images, string? imageUrl, string trustedStorageBucket, string expectedPrefix)
        {
            if (string.IsNullOrWhiteSpace(imageUrl) || images.ContainsKey(imageUrl))
            {
                return;
            }

            if (!ListingImageValidator.TryGetTrustedObjectName(imageUrl, trustedStorageBucket, expectedPrefix, out var objectName))
            {
                return;
            }

            images.Add(imageUrl, new TrustedListingImage(imageUrl, objectName));
        }

        // This function deletes a single image from cloud storage.
        private async Task DeleteImageFromCloudAsync(string objectName, string trustedStorageBucket)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(objectName))
                {
                    return;
                }

                await _storageClient.DeleteObjectAsync(trustedStorageBucket, objectName);
            }
            catch (Exception)
            {
                // Image cleanup must not block listing operations.
            }
        }

        private string GetRequiredStorageBucket()
        {
            var storageBucket = _configuration[StorageBucketConfigKey];
            if (string.IsNullOrWhiteSpace(storageBucket))
            {
                throw new InvalidOperationException("חסרה ההגדרה Firebase:StorageBucket.");
            }

            return storageBucket;
        }

        private sealed class TrustedListingImage
        {
            public TrustedListingImage(string url, string objectName)
            {
                Url = url;
                ObjectName = objectName;
            }

            public string Url { get; }

            public string ObjectName { get; }
        }
    }
}
