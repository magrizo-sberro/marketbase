using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using MarketBase.Api.Dtos.Listings;
using MarketBase.Api.Mappers;
using MarketBase.Api.Models.Listings;
using MarketBase.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace MarketBase.Api.Controllers
{
    /*
     * This base controller provides shared helpers for reading the authenticated user identity from claims
     * and common controller utilities reused across API endpoints.
     */
    public abstract class BaseApiController : ControllerBase
    {
        /*
         * This function returns the authenticated user's Firebase UID from claims.
         * It reads the canonical NameIdentifier claim set by the authentication layer.
         */
        protected string? GetCurrentUserId()
        {
            return User.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        /*
         * This function returns the authenticated user's email from claims when available.
         * It reads the canonical Email claim set by the authentication layer.
         */
        protected string? GetCurrentUserEmail()
        {
            return User.FindFirstValue(ClaimTypes.Email);
        }

        /*
         * This function returns a consistent paginated OK response for listing collections.
         * It maps ListingBase entities to ListingDto objects and resolves CategoryKey per CategoryId.
         */
        protected async Task<IActionResult> OkPaginatedListingsAsync(PagedResult<ListingBase> pagedResult, int requestedPageSize, CategoriesService categoriesService)
        {
            if (pagedResult == null || categoriesService == null)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            // This normalizes Items to a non-null list to avoid null checks downstream.
            var listings = pagedResult.Items ?? new List<ListingBase>();

            // This chooses the page size used for totalPages calculation and for the response payload.
            // The request value is the primary source; we fall back to the service value when needed.
            var pageSize = requestedPageSize > 0 ? requestedPageSize : pagedResult.PageSize;
            if (pageSize <= 0)
            {
                pageSize = 1;
            }

            // This computes the number of pages based on the total count and the resolved page size.
            var totalPages = (int)Math.Ceiling((double)pagedResult.TotalCount / pageSize);

            // This returns an empty paginated response with the same shape used across the API.
            if (listings.Count == 0)
            {
                return Ok(new
                {
                    items = new List<ListingDto>(),
                    totalCount = pagedResult.TotalCount,
                    page = pagedResult.Page,
                    pageSize,
                    totalPages
                });
            }

            // This extracts unique CategoryIds so CategoryKey resolution is done in one call.
            var categoryIds = listings
                .Where(listing => !string.IsNullOrWhiteSpace(listing.CategoryId))
                .Select(listing => listing.CategoryId!)
                .Distinct(StringComparer.Ordinal)
                .ToList();

            // This resolves CategoryKey per CategoryId so the mapper can build ListingDto consistently.
            var categoryKeyByCategoryId = await categoriesService.GetCategoryKeysByIdsAsync(categoryIds);

            // This maps entities to DTOs and enriches them with CategoryKey and DynamicFields.
            var items = ListingListItemMapper.MapToList(listings, categoryKeyByCategoryId);

            return Ok(new
            {
                items,
                totalCount = pagedResult.TotalCount,
                page = pagedResult.Page,
                pageSize,
                totalPages
            });
        }
    }
}
