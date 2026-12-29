using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MarketBase.Api.Dtos.Users;
using MarketBase.Api.Models;
using MarketBase.Api.Settings;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace MarketBase.Api.Services
{
    /*
     * This service manages user persistence and profile updates in MongoDB.
     * It also handles the sync flow that runs after Firebase authentication.
     */
    public class UsersService
    {
        private readonly IMongoCollection<UserModel> _usersCollection;
        private readonly ListingsService _listingsService;

        public UsersService(IMongoDatabase database, IOptions<MongoSettings> mongoSettings, ListingsService listingsService)
        {
            var settings = mongoSettings.Value;
            _usersCollection = database.GetCollection<UserModel>(settings.UsersCollectionName);
            _listingsService = listingsService;
        }

        // This function returns a user by Firebase UID when exists, otherwise null.
        public async Task<UserModel?> GetUserByIdAsync(string userId)
        {
            if (string.IsNullOrWhiteSpace(userId))
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            return await _usersCollection.Find(user => user.Id == userId).FirstOrDefaultAsync();
        }

        /*
         * This function syncs an authenticated Firebase user into MongoDB.
         * It creates the user when missing, otherwise updates basic fields and last login time.
         */
        public async Task<UserModel> SyncUserAsync(string userId, string email, string fullName)
        {
            if (string.IsNullOrWhiteSpace(userId) || string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(fullName))
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            var existingById = await _usersCollection.Find(user => user.Id == userId).FirstOrDefaultAsync();
            if (existingById == null)
            {
                var existingByEmail = await _usersCollection.Find(user => user.Email == email).FirstOrDefaultAsync();
                if (existingByEmail != null && !string.Equals(existingByEmail.Id, userId, StringComparison.Ordinal))
                {
                    throw new ArgumentException("קיים משתמש עם אותו אימייל אך מזהה אחר.");
                }

                var nowUtc = DateTime.UtcNow;

                var newUser = new UserModel
                {
                    Id = userId,
                    FullName = fullName,
                    Email = email,
                    RegistrationDate = nowUtc,
                    LastLoginDate = nowUtc
                };

                await _usersCollection.InsertOneAsync(newUser);
                return newUser;
            }

            var update = Builders<UserModel>.Update
                .Set(user => user.FullName, fullName)
                .Set(user => user.Email, email)
                .Set(user => user.LastLoginDate, DateTime.UtcNow);

            await _usersCollection.UpdateOneAsync(user => user.Id == userId, update);

            existingById.FullName = fullName;
            existingById.Email = email;
            existingById.LastLoginDate = DateTime.UtcNow;

            return existingById;
        }

        /*
         * This function updates the current user's profile fields.
         * When the region changes, it also updates the region on the user's existing listings.
         */
        public async Task UpdateProfileAsync(string userId, UpdateProfileRequest request)
        {
            if (string.IsNullOrWhiteSpace(userId) || request == null)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            var existingUser = await _usersCollection.Find(user => user.Id == userId).FirstOrDefaultAsync();

            if (existingUser == null)
            {
                throw new ArgumentException("משתמש לא נמצא.");
            }

            var oldRegion = existingUser.Region;

            var update = Builders<UserModel>.Update
                .Set(user => user.ContactEmail, request.ContactEmail)
                .Set(user => user.ContactPhone, request.ContactPhone)
                .Set(user => user.ShowEmailInListings, request.ShowEmailInListings)
                .Set(user => user.ShowPhoneInListings, request.ShowPhoneInListings)
                .Set(user => user.Region, request.Region)
                .Set(user => user.ProfileNote, request.ProfileNote);

            await _usersCollection.UpdateOneAsync(user => user.Id == userId, update);

            var newRegion = request.Region;

            if (!string.Equals(oldRegion, newRegion, StringComparison.Ordinal) && !string.IsNullOrWhiteSpace(newRegion))
            {
                await _listingsService.UpdateRegionForSellerAsync(userId, newRegion);
            }
        }
    }
}
