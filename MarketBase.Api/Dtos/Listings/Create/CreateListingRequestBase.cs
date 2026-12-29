using System.Collections.Generic;

namespace MarketBase.Api.Dtos.Listings.Create
{
    // This DTO represents the common request body for creating a listing.
    public abstract class CreateListingRequestBase
    {
        // Listing category identifier.
        public string CategoryId { get; set; } = null!;

        // Listing title value.
        public string Title { get; set; } = null!;

        // Listing description text.
        public string Description { get; set; } = null!;

        // Main listing image URL.
        public string MainImageUrl { get; set; } = null!;

        // Optional additional listing image URLs.
        public List<string> AdditionalImageUrls { get; set; } = new();

        // Listing price value.
        public decimal Price { get; set; }
    }
}
