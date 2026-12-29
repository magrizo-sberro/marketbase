using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace MarketBase.Api.Models.Categories
{
    /*
     * This model defines the data stored for a listing category.
     * It is persisted in MongoDB and used for category display and handler resolution.
     */
    public class CategoryModel
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        // Category identifier used in code and APIs.
        public string CategoryKey { get; set; } = null!;

        // Category name shown to the user.
        public string DisplayName { get; set; } = null!;

        // Optional short description shown in the UI.
        public string? Description { get; set; }

        // Image URL used by the client for rendering.
        public string ImageUrl { get; set; } = null!;
    }
}
