using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;

namespace MarketBase.Api.Dtos.Listings
{
    // This DTO represents listing data returned by the API.
    public class ListingDto
    {
        // Listing identifier.
        public string Id { get; set; } = null!;

        // Listing category identifier.
        public string CategoryId { get; set; } = null!;

        // Listing category key used by the client for badge logic.
        public string CategoryKey { get; set; } = null!;

        // Listing seller identifier.
        public string SellerId { get; set; } = null!;

        // Listing title.
        public string Title { get; set; } = null!;

        // Listing description text.
        public string Description { get; set; } = null!;

        // Main listing image URL.
        public string MainImageUrl { get; set; } = null!;

        // Optional additional listing image URLs.
        public List<string> AdditionalImageUrls { get; set; } = new();

        // Listing price value.
        public decimal Price { get; set; }

        // Listing likes count value.
        public int LikesCount { get; set; }

        // Listing region label.
        public string Region { get; set; } = null!;

        // Listing creation time in UTC.
        public DateTime CreatedAt { get; set; }

        // Optional listing last update time in UTC.
        public DateTime? UpdatedAt { get; set; }

        // Listing category specific fields returned by the API.
        [JsonExtensionData]
        public Dictionary<string, object?> DynamicFields { get; set; } = new();
    }
}
