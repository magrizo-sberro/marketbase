using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using MarketBase.Api.Dtos.Listings;
using MarketBase.Api.Handlers.Requests;
using MarketBase.Api.Mappers;
using MarketBase.Api.Handlers.Contexts;
using MarketBase.Api.Models.Listings;
using MarketBase.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace MarketBase.Api.Controllers
{
    /*
     * This controller manages user favorites (add, remove, list, and check).
     * It resolves user identity from claims and delegates persistence to FavoritesService.
     */
    [ApiController]
    [Route("api/favorites")]
    [Authorize]
    public class FavoritesController : BaseApiController
    {
        private readonly FavoritesService _favoritesService;
        private readonly ListingsService _listingsService;
        private readonly CategoriesService _categoriesService;

        public FavoritesController(FavoritesService favoritesService, ListingsService listingsService, CategoriesService categoriesService)
        {
            _favoritesService = favoritesService;
            _listingsService = listingsService;
            _categoriesService = categoriesService;
        }

        // This function adds a listing to the authenticated user's favorites.
        [HttpPost("{listingId}")]
        public async Task<IActionResult> AddFavorite([FromRoute] string listingId)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                var listing = await _listingsService.GetByIdAsync(listingId);
                if (listing == null)
                {
                    return NotFound(new { error = "המודעה לא נמצאה." });
                }

                if (string.Equals(listing.SellerId, userId, StringComparison.Ordinal))
                {
                    throw new ArgumentException("לא ניתן להוסיף מודעה שלך למועדפים.");
                }

                var wasAdded = await _favoritesService.AddFavoriteAsync(userId, listingId);
                if (wasAdded)
                {
                    await _listingsService.IncrementLikesCountAsync(listingId);
                }

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // This function removes a listing from the authenticated user's favorites.
        [HttpDelete("{listingId}")]
        public async Task<IActionResult> RemoveFavorite([FromRoute] string listingId)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                if (await _favoritesService.RemoveFavoriteAsync(userId, listingId))
                {
                    await _listingsService.DecrementLikesCountAsync(listingId);
                }

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        /*
         * This function returns the authenticated user's favorites as paged ListingDto items.
         * It uses the shared ListingSearchRequest parser for paging/sorting consistency.
         */
        [HttpGet("my")]
        public async Task<IActionResult> GetMyFavorites([FromQuery] Dictionary<string, string> queryParams)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                queryParams ??= new Dictionary<string, string>();
                var request = ListingSearchRequestHandler.Parse(queryParams);

                var favoriteIds = await _favoritesService.GetAllFavoriteListingIdsForUserAsync(userId);
                if (favoriteIds.Count == 0)
                {
                    return Ok(new
                    {
                        items = new List<ListingDto>(),
                        totalCount = 0,
                        page = request.Page,
                        pageSize = request.PageSize,
                        totalPages = 0
                    });
                }

                var favoritesFilter = Builders<ListingBase>.Filter.In(listing => listing.Id, favoriteIds);

                var pagedResult = await _listingsService.SearchAsync(
                    favoritesFilter, request.Page, request.PageSize, request.SortBy, request.SortOrder);

                return await OkPaginatedListingsAsync(pagedResult, request.PageSize, _categoriesService);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // This function checks if the authenticated user has the listing in favorites.
        [HttpGet("check/{listingId}")]
        public async Task<IActionResult> CheckIsFavorite([FromRoute] string listingId)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                var isFavorite = await _favoritesService.IsFavoriteAsync(userId, listingId);
                return Ok(new { isFavorite });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }
}
