using System.Collections.Generic;

namespace MarketBase.Api.Dtos.Listings.Update
{
    // This DTO represents the common request body for updating a listing.
    public abstract class UpdateListingRequestBase
    {
        // Listing title update value.
        public string? Title { get; set; }

        // Listing description update value.
        public string? Description { get; set; }

        // Main listing image URL update value.
        public string? MainImageUrl { get; set; }

        // Additional listing image URLs update value.
        public List<string>? AdditionalImageUrls { get; set; }

        // Listing price update value.
        public decimal? Price { get; set; }
    }
}
