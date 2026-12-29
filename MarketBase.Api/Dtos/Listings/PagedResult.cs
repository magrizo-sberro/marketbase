using System.Collections.Generic;

namespace MarketBase.Api.Dtos.Listings
{
    // This DTO represents a paged response wrapper.
    public class PagedResult<T>
    {
        // Paged items list.
        public List<T> Items { get; set; } = new();

        // Total items count value.
        public long TotalCount { get; set; }

        // Page number value.
        public int Page { get; set; }

        // Page size value.
        public int PageSize { get; set; }
    }
}
