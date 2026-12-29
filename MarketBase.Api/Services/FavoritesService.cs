using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MarketBase.Api.Models.Favorites;
using MarketBase.Api.Settings;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace MarketBase.Api.Services
{
    /*
     * This service manages favorites persistence and related queries.
     * It validates input and stores favorites with a UTC timestamp.
     *
     * Note: Indexes are created in MongoDB (Atlas). A UNIQUE compound index on (userId, listingId)
     * is expected to prevent duplicate favorites.
     */
    public class FavoritesService
    {
        private readonly IMongoCollection<FavoriteModel> _favoritesCollection;

        public FavoritesService(IMongoDatabase database, IOptions<MongoSettings> mongoOptions)
        {
            var settings = mongoOptions.Value;
            _favoritesCollection = database.GetCollection<FavoriteModel>(settings.FavoritesCollectionName);
        }

        // This function returns true when the given listing is in the user's favorites.
        public async Task<bool> IsFavoriteAsync(string userId, string listingId)
        {
            ValidateUserId(userId);
            ValidateListingId(listingId);

            var favoriteFilter = Builders<FavoriteModel>.Filter.And(
                Builders<FavoriteModel>.Filter.Eq(favorite => favorite.UserId, userId),
                Builders<FavoriteModel>.Filter.Eq(favorite => favorite.ListingId, listingId));

            var existing = await _favoritesCollection.Find(favoriteFilter).FirstOrDefaultAsync();
            return existing != null;
        }

        /*
         * This function adds a favorite record and returns true only when it was inserted.
         * With the UNIQUE (userId, listingId) index, duplicate requests return false so the controller
         * can avoid incrementing likes twice.
         */
        public async Task<bool> AddFavoriteAsync(string userId, string listingId)
        {
            ValidateUserId(userId);
            ValidateListingId(listingId);

            var favorite = new FavoriteModel
            {
                UserId = userId,
                ListingId = listingId,
                CreatedAt = DateTime.UtcNow
            };

            try
            {
                await _favoritesCollection.InsertOneAsync(favorite);
                return true;
            }
            catch (MongoWriteException)
            {
                // If it already exists (e.g., double-click), return false.
                if (await IsFavoriteAsync(userId, listingId))
                {
                    return false;
                }

                throw new ArgumentException("לא ניתן להוסיף את המודעה למועדפים.");
            }
        }

        // This function removes a favorite record and returns true when something was deleted.
        public async Task<bool> RemoveFavoriteAsync(string userId, string listingId)
        {
            ValidateUserId(userId);
            ValidateListingId(listingId);

            var favoriteFilter = Builders<FavoriteModel>.Filter.And(
                Builders<FavoriteModel>.Filter.Eq(favorite => favorite.UserId, userId),
                Builders<FavoriteModel>.Filter.Eq(favorite => favorite.ListingId, listingId));

            var result = await _favoritesCollection.DeleteOneAsync(favoriteFilter);
            return result.DeletedCount > 0;
        }

        // This function returns all favorite listing ids for the given user.
        public async Task<List<string>> GetAllFavoriteListingIdsForUserAsync(string userId)
        {
            ValidateUserId(userId);

            var userFilter = Builders<FavoriteModel>.Filter.Eq(favorite => favorite.UserId, userId);

            return await _favoritesCollection
                .Find(userFilter)
                .Project(favorite => favorite.ListingId)
                .ToListAsync();
        }

        // This function deletes all favorites for a listing.
        public async Task DeleteAllForListingAsync(string listingId)
        {
            ValidateListingId(listingId);

            var listingFilter = Builders<FavoriteModel>.Filter.Eq(favorite => favorite.ListingId, listingId);
            await _favoritesCollection.DeleteManyAsync(listingFilter);
        }

        // This function validates an authenticated user id.
        private static void ValidateUserId(string userId)
        {
            if (string.IsNullOrWhiteSpace(userId))
            {
                throw new ArgumentException("לא ניתן לזהות את המשתמש.");
            }
        }

        // This function validates a MongoDB ObjectId string used as a listing id.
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
