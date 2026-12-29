using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using MarketBase.Api.Dtos.Listings.Create;
using MarketBase.Api.Dtos.Listings.Update;
using MarketBase.Api.Dtos.Listings;
using MarketBase.Api.Handlers.Listings;
using MarketBase.Api.Handlers.Requests;
using MarketBase.Api.Handlers.Contexts;
using MarketBase.Api.Mappers;
using MarketBase.Api.Models.Listings;
using MarketBase.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using MongoDB.Driver;

namespace MarketBase.Api.Controllers
{
    /*
     * This controller exposes listing endpoints (search, details, create, update, delete).
     * Category-specific behavior is delegated to IListingHandler implementations.
     */
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ListingsController : BaseApiController
    {
        private readonly ListingsService _listingsService;
        private readonly CategoriesService _categoriesService;
        private readonly UsersService _usersService;
        private readonly IConfiguration _configuration;

        // This dictionary maps a category key to the handler that supports that category.
        private readonly Dictionary<string, IListingHandler> _handlersByCategoryKey;

        public ListingsController(ListingsService listingsService, CategoriesService categoriesService, UsersService usersService, IEnumerable<IListingHandler> handlers, IConfiguration configuration)
        {
            _listingsService = listingsService;
            _categoriesService = categoriesService;
            _usersService = usersService;
            _configuration = configuration;
            _handlersByCategoryKey = handlers.ToDictionary(handler => handler.CategoryKey, StringComparer.OrdinalIgnoreCase);
        }

        // This function performs a public paged search for a specific category with optional category filters.
        [AllowAnonymous]
        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] Dictionary<string, string> queryParams)
        {
            try
            {
                queryParams ??= new Dictionary<string, string>();
                var request = ListingSearchRequestHandler.Parse(queryParams);

                if (string.IsNullOrWhiteSpace(request.CategoryId))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                var category = await _categoriesService.GetByIdAsync(request.CategoryId);

                // The category must exist and have a matching handler.
                if (category == null || !_handlersByCategoryKey.TryGetValue(category.CategoryKey, out var handler))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                // Base filter includes only listings from the requested categoryId.
                var categoryFilter = Builders<ListingBase>.Filter.Eq(listing => listing.CategoryId, request.CategoryId);

                // Category-specific filter can be null when no supported filters were provided.
                var handlerFilter = handler.BuildFilter(request.Filters);

                // The final filter always includes the category filter and optionally includes the handler filter.
                var combinedFilter = handlerFilter == null ? categoryFilter : Builders<ListingBase>.Filter.And(categoryFilter, handlerFilter);

                var pagedResult = await _listingsService.SearchAsync(combinedFilter, request.Page, request.PageSize, request.SortBy, request.SortOrder);

                return await OkPaginatedListingsAsync(pagedResult, request.PageSize, _categoriesService);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // This function returns the authenticated user's listings as paged ListingDto items.
        [HttpGet("my")]
        public async Task<IActionResult> GetMyListings([FromQuery] Dictionary<string, string> queryParams)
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

                var pagedResult = await _listingsService.GetBySellerAsync(userId, request.Page, request.PageSize, request.SortBy, request.SortOrder);

                return await OkPaginatedListingsAsync(pagedResult, request.PageSize, _categoriesService);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // This function returns a listing by id including its category key and seller details.
        [AllowAnonymous]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            try
            {
                var listing = await _listingsService.GetByIdAsync(id);
                if (listing == null)
                {
                    return NotFound(new { error = "המודעה לא נמצאה." });
                }

                var category = await _categoriesService.GetByIdAsync(listing.CategoryId);
                if (category == null)
                {
                    throw new ArgumentException("לא ניתן לקבוע קטגוריה עבור המודעה.");
                }

                var seller = await _usersService.GetUserByIdAsync(listing.SellerId);
                var dto = ListingListItemMapper.MapToDtoWithSeller(listing, category.CategoryKey, seller);

                return Ok(dto);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // This function creates a new listing for the authenticated user.
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] JsonElement body)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                var user = await _usersService.GetUserByIdAsync(userId);
                if (user == null)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                if (string.IsNullOrWhiteSpace(user.Region))
                {
                    throw new ArgumentException("יש לעדכן אזור בפרופיל לפני יצירת מודעה.");
                }

                if (!body.TryGetProperty("categoryId", out var categoryIdElement) || string.IsNullOrWhiteSpace(categoryIdElement.GetString()))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                var categoryId = categoryIdElement.GetString()!;
                var category = await _categoriesService.GetByIdAsync(categoryId);

                if (category == null || !_handlersByCategoryKey.TryGetValue(category.CategoryKey, out var handler))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                /*
                 * Each category uses a different create DTO.
                 * We deserialize into the handler create request type.
                 */
                object? requestObject;
                try
                {
                    requestObject = JsonSerializer.Deserialize(body.GetRawText(), handler.CreateRequestType, ApiJsonOptions.Default);
                }
                catch (JsonException)
                {
                    requestObject = null;
                }

                if (requestObject == null)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                if (requestObject is not CreateListingRequestBase createRequest)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                ListingImageValidator.ValidateForCreate(createRequest.MainImageUrl, createRequest.AdditionalImageUrls, GetRequiredStorageBucket(), userId, category.CategoryKey);

                var context = new ListingCreationContext { SellerId = userId, SellerRegion = user.Region! };

                /*
                 * The handler builds the listing model and validates the category rules.
                 * The server enforces seller id and does not trust client identity fields.
                 */
                var listing = handler.CreateFromRequest(requestObject, context);
                listing.SellerId = userId;

                await _listingsService.CreateAsync(listing);

                /*
                 * The response returns the created listing and a route to fetch it by id.
                 * This lets the client navigate to the details endpoint consistently.
                 */
                return CreatedAtAction(nameof(GetById), new { id = listing.Id }, listing);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // This function updates an existing listing owned by the authenticated user.
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] JsonElement body)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                var listing = await _listingsService.GetByIdAsync(id);
                if (listing == null)
                {
                    return NotFound(new { error = "המודעה לא נמצאה." });
                }

                if (!string.Equals(listing.SellerId, userId, StringComparison.Ordinal))
                {
                    throw new ArgumentException("אין הרשאה לבצע פעולה זו.");
                }

                var category = await _categoriesService.GetByIdAsync(listing.CategoryId);
                if (category == null)
                {
                    throw new ArgumentException("לא ניתן לקבוע קטגוריה עבור המודעה.");
                }

                if (!_handlersByCategoryKey.TryGetValue(category.CategoryKey, out var handler))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                /*
                 * Each category uses a different update DTO.
                 * We deserialize into the handler update request type.
                 */
                object? requestObject;
                try
                {
                    requestObject = JsonSerializer.Deserialize(body.GetRawText(), handler.UpdateRequestType, ApiJsonOptions.Default);
                }
                catch (JsonException)
                {
                    requestObject = null;
                }

                if (requestObject == null)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                if (requestObject is not UpdateListingRequestBase updateRequest)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                ListingImageValidator.ValidateForUpdate(updateRequest.MainImageUrl, updateRequest.AdditionalImageUrls, GetRequiredStorageBucket(), listing.SellerId, category.CategoryKey);

                /*
                 * The handler validates and applies the category-specific updates.
                 * The listing instance remains the same and is persisted after the changes.
                 */
                handler.UpdateFromRequest(listing, requestObject);

                await _listingsService.UpdateAsync(id, listing, category.CategoryKey);

                /*
                 * No response body is needed after a successful update.
                 * The client can fetch the updated listing using the details endpoint.
                 */
                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        // This function deletes an existing listing owned by the authenticated user.
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                var listing = await _listingsService.GetByIdAsync(id);
                if (listing == null)
                {
                    return NotFound(new { error = "המודעה לא נמצאה." });
                }

                // Only the owner can delete their listing.
                if (!string.Equals(listing.SellerId, userId, StringComparison.Ordinal))
                {
                    throw new ArgumentException("אין הרשאה לבצע פעולה זו.");
                }

                var category = await _categoriesService.GetByIdAsync(listing.CategoryId);
                if (category == null)
                {
                    throw new ArgumentException("לא ניתן לקבוע קטגוריה עבור המודעה.");
                }

                await _listingsService.DeleteAsync(id, category.CategoryKey);

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        private string GetRequiredStorageBucket()
        {
            var storageBucket = _configuration["Firebase:StorageBucket"];
            if (string.IsNullOrWhiteSpace(storageBucket))
            {
                throw new InvalidOperationException("חסרה ההגדרה Firebase:StorageBucket.");
            }

            return storageBucket;
        }
    }
}
