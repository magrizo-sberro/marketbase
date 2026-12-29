using System.Collections.Generic;

namespace MarketBase.Api.Dtos.Listings
{
    // This DTO represents query parameters used for listing search and paging.
    public class ListingSearchRequest
    {
        // Page number value.
        public int Page { get; set; } = 1;

        // Page size value.
        public int PageSize { get; set; } = 12;

        // Sort field value.
        public string SortBy { get; set; } = "date";

        // Sort order value.
        public string SortOrder { get; set; } = "desc";

        // Listing category identifier value.
        public string? CategoryId { get; set; }

        // Dynamic filters map value.
        public Dictionary<string, string> Filters { get; set; } = new();
    }
}
