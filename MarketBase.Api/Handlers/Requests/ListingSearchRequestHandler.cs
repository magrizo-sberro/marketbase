using System;
using System.Collections.Generic;
using System.Linq;
using MarketBase.Api.Dtos.Listings;

namespace MarketBase.Api.Handlers.Requests
{
    /*
     * This handler parses listing search query parameters into a ListingSearchRequest.
     * It extracts paging and sorting fields explicitly and collects remaining parameters as category filters.
     */
    public static class ListingSearchRequestHandler
    {
        // This function builds a ListingSearchRequest from query parameters and removes invalid filter values.
        public static ListingSearchRequest Parse(Dictionary<string, string> queryParams)
        {
            var request = new ListingSearchRequest();

            if (queryParams.TryGetValue("page", out var pageValue) && int.TryParse(pageValue, out var pageNumber))
            {
                request.Page = Math.Max(1, pageNumber);
            }

            if (queryParams.TryGetValue("pageSize", out var pageSizeValue) && int.TryParse(pageSizeValue, out var pageSize))
            {
                request.PageSize = Math.Clamp(pageSize, 1, 50);
            }

            if (queryParams.TryGetValue("sortBy", out var sortByValue) && !string.IsNullOrWhiteSpace(sortByValue))
            {
                request.SortBy = sortByValue;
            }

            if (queryParams.TryGetValue("sortOrder", out var sortOrderValue) && !string.IsNullOrWhiteSpace(sortOrderValue))
            {
                request.SortOrder = sortOrderValue;
            }

            if (queryParams.TryGetValue("categoryId", out var categoryIdValue) && !string.IsNullOrWhiteSpace(categoryIdValue))
            {
                request.CategoryId = categoryIdValue;
            }

            var reservedQueryKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "page", "pageSize", "sortBy", "sortOrder", "categoryId"
            };

            /*
             * This builds the Filters dictionary from all non-reserved query parameters.
             * It removes empty values and common JS placeholders ("null", "undefined").
             */
            request.Filters = queryParams
                .Where(queryParameter => !reservedQueryKeys.Contains(queryParameter.Key))
                .Where(queryParameter => !string.IsNullOrWhiteSpace(queryParameter.Value))
                .Where(queryParameter => !string.Equals(queryParameter.Value, "null", StringComparison.OrdinalIgnoreCase))
                .Where(queryParameter => !string.Equals(queryParameter.Value, "undefined", StringComparison.OrdinalIgnoreCase))
                .ToDictionary(queryParameter => queryParameter.Key, queryParameter => queryParameter.Value);

            return request;
        }
    }
}
