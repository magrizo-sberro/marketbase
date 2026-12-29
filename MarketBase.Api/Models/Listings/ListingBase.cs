using System;
using System.Collections.Generic;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace MarketBase.Api.Models.Listings
{
    /*
     * This base model defines the shared fields for all listing categories.
     * MongoDB polymorphism is configured via discriminator metadata so the listings collection
     * can store multiple derived listing types (cars, books, phones, etc.) in a single collection.
     */
    [BsonDiscriminator(Required = true, RootClass = true)]
    [BsonKnownTypes(
        typeof(CarListing),
        typeof(BookListing),
        typeof(ElectricListing),
        typeof(ComputerListing),
        typeof(PhoneListing),
        typeof(FurnitureListing)
    )]
    public abstract class ListingBase
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        [BsonRepresentation(BsonType.ObjectId)]
        public string CategoryId { get; set; } = null!;

        // Firebase UID of the listing owner.
        public string SellerId { get; set; } = null!;

        // Listing title shown in search results and details view.
        public string Title { get; set; } = null!;

        // Free text description provided by the seller.
        public string Description { get; set; } = null!;

        // Main listing image URL.
        public string MainImageUrl { get; set; } = null!;

        // Optional additional images (up to the limit enforced by validation).
        public List<string> AdditionalImageUrls { get; set; } = new();

        [BsonRepresentation(BsonType.Decimal128)]
        public decimal Price { get; set; }

        // Likes count shown on the listing card details.
        public int LikesCount { get; set; } = 0;

        // Region label used for search and display.
        public string Region { get; set; } = null!;

        // UTC creation time.
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // UTC last update time (null when never updated).
        public DateTime? UpdatedAt { get; set; }
    }
}
