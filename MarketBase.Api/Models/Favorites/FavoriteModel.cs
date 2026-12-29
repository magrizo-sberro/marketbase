using System;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace MarketBase.Api.Models.Favorites
{
    /*
     * This model defines the data stored for a listing like.
     * It is persisted in MongoDB and represents one user liking one listing.
     */
    public class FavoriteModel
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        // Firebase UID of the user who liked the listing.
        public string UserId { get; set; } = null!;

        // Listing id that was liked.
        [BsonRepresentation(BsonType.ObjectId)]
        public string ListingId { get; set; } = null!;

        // UTC creation time.
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
