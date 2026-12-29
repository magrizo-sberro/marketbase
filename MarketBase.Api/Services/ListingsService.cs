using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MarketBase.Api.Dtos.Listings;
using MarketBase.Api.Models.Listings;
using MarketBase.Api.Settings;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace MarketBase.Api.Services
{
    /*
     * This service persists listing documents in MongoDB.
     * It also triggers related cleanup operations such as image cleanup and favorites cleanup.
     */
    public class ListingsService
    {
        private readonly IMongoCollection<ListingBase> _listings;
        private readonly FavoritesService _favoritesService;
        private readonly ListingImagesService _listingImagesService;

        public ListingsService(IMongoDatabase database, IOptions<MongoSettings> mongoOptions, FavoritesService favoritesService, ListingImagesService listingImagesService)
        {
            var settings = mongoOptions.Value;
            _listings = database.GetCollection<ListingBase>(settings.ListingsCollectionName);
            _favoritesService = favoritesService;
            _listingImagesService = listingImagesService;
        }

        // This function performs a paged search using a filter and sorting parameters.
        public async Task<PagedResult<ListingBase>> SearchAsync(FilterDefinition<ListingBase> filter, int page, int pageSize, string sortBy, string sortOrder)
        {
            var totalCount = await _listings.CountDocumentsAsync(filter);
            var sortDefinition = BuildSortDefinition(sortBy, sortOrder);

            var items = await _listings.Find(filter)
                .Sort(sortDefinition)
                .Skip((page - 1) * pageSize)
                .Limit(pageSize)
                .ToListAsync();

            return new PagedResult<ListingBase>
            {
                Items = items,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize
            };
        }

        // This function returns a listing by id, or null when not found.
        public async Task<ListingBase?> GetByIdAsync(string id)
        {
            ValidateListingId(id);
            return await _listings.Find(listing => listing.Id == id).FirstOrDefaultAsync();
        }

        // This function returns all listings for a category id (empty list when categoryId is missing).
        public async Task<List<ListingBase>> GetByCategoryAsync(string categoryId)
        {
            if (string.IsNullOrWhiteSpace(categoryId))
            {
                return new List<ListingBase>();
            }

            return await _listings.Find(listing => listing.CategoryId == categoryId).ToListAsync();
        }

        // This function returns listings created by a seller with paging and sorting.
        public async Task<PagedResult<ListingBase>> GetBySellerAsync(string sellerId, int page, int pageSize, string sortBy, string sortOrder)
        {
            if (string.IsNullOrWhiteSpace(sellerId))
            {
                return new PagedResult<ListingBase>();
            }

            var filter = Builders<ListingBase>.Filter.Eq(listing => listing.SellerId, sellerId);
            return await SearchAsync(filter, page, pageSize, sortBy, sortOrder);
        }

        // This function creates a new listing document.
        public async Task CreateAsync(ListingBase listing) => await _listings.InsertOneAsync(listing);

        // This function updates a listing while preserving immutable fields and triggering image cleanup.
        public async Task UpdateAsync(string id, ListingBase updatedListing, string categoryKey)
        {
            ValidateListingId(id);

            var currentListing = await _listings.Find(listing => listing.Id == id).FirstOrDefaultAsync();
            if (currentListing == null)
            {
                return;
            }

            await _listingImagesService.DeleteRemovedImagesAsync(currentListing, updatedListing, categoryKey);

            updatedListing.UpdatedAt = DateTime.UtcNow;

            updatedListing.Id = currentListing.Id;
            updatedListing.SellerId = currentListing.SellerId;
            updatedListing.CategoryId = currentListing.CategoryId;
            updatedListing.CreatedAt = currentListing.CreatedAt;
            updatedListing.LikesCount = currentListing.LikesCount;
            updatedListing.Region = currentListing.Region;

            await _listings.ReplaceOneAsync(listing => listing.Id == id, updatedListing);
        }

        // This function deletes a listing, triggers image cleanup, and removes related favorites.
        public async Task DeleteAsync(string id, string categoryKey)
        {
            ValidateListingId(id);

            var listing = await _listings.Find(existingListing => existingListing.Id == id).FirstOrDefaultAsync();
            if (listing != null)
            {
                await _listingImagesService.DeleteAllImagesAsync(listing, categoryKey);
            }

            await _favoritesService.DeleteAllForListingAsync(id);
            await _listings.DeleteOneAsync(listingToDelete => listingToDelete.Id == id);
        }

        // This function increments the likes count for a listing.
        public async Task IncrementLikesCountAsync(string listingId)
        {
            ValidateListingId(listingId);

            var listingFilter = Builders<ListingBase>.Filter.Eq(listing => listing.Id, listingId);
            var updateDefinition = Builders<ListingBase>.Update.Inc(listing => listing.LikesCount, 1);
            await _listings.UpdateOneAsync(listingFilter, updateDefinition);
        }

        // This function decrements the likes count for a listing.
        public async Task DecrementLikesCountAsync(string listingId)
        {
            ValidateListingId(listingId);

            // MongoDB filter ensures we decrement only when LikesCount > 0 to avoid negative counts.
            var listingFilter = Builders<ListingBase>.Filter.And(
                Builders<ListingBase>.Filter.Eq(listing => listing.Id, listingId),
                Builders<ListingBase>.Filter.Gt(listing => listing.LikesCount, 0));

            var updateDefinition = Builders<ListingBase>.Update.Inc(listing => listing.LikesCount, -1);
            await _listings.UpdateOneAsync(listingFilter, updateDefinition);
        }

        // This function updates the region field for all listings of a seller.
        public async Task UpdateRegionForSellerAsync(string sellerId, string newRegion)
        {
            if (string.IsNullOrWhiteSpace(sellerId) || string.IsNullOrWhiteSpace(newRegion))
            {
                return;
            }

            var sellerFilter = Builders<ListingBase>.Filter.Eq(listing => listing.SellerId, sellerId);
            var updateDefinition = Builders<ListingBase>.Update.Set(listing => listing.Region, newRegion);
            await _listings.UpdateManyAsync(sellerFilter, updateDefinition);
        }

        // This function builds the MongoDB sort definition based on sortBy and sortOrder.
        private static SortDefinition<ListingBase> BuildSortDefinition(string sortBy, string sortOrder)
        {
            var sortBuilder = Builders<ListingBase>.Sort;
            var isAsc = string.Equals(sortOrder, "asc", StringComparison.OrdinalIgnoreCase);

            // This switch selects the sort field (price or the default CreatedAt) and applies ascending or descending based on sortOrder.
            return (sortBy?.ToLowerInvariant()) switch
            {
                "price" => isAsc ? sortBuilder.Ascending(listing => listing.Price) : sortBuilder.Descending(listing => listing.Price),
                _ => isAsc ? sortBuilder.Ascending(listing => listing.CreatedAt) : sortBuilder.Descending(listing => listing.CreatedAt)
            };
        }

        // This function validates listing ids and throws ArgumentException when the id is missing or invalid.
        private static void ValidateListingId(string listingId)
        {
            if (string.IsNullOrWhiteSpace(listingId))
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            if (!ObjectId.TryParse(listingId, out _))
            {
                throw new ArgumentException("מזהה מודעה אינו תקין.");
            }
        }
    }
}
