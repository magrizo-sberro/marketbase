using System;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace MarketBase.Api.Models.Contact
{
    /*
     * This model defines the data stored for a user contact message.
     * It is persisted in MongoDB and used by the contact/support flow in the API.
     */
    public class ContactMessageModel
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string Id { get; set; } = null!;

        // Firebase UID of the sender.
        public string UserId { get; set; } = null!;

        // Sender email snapshot at submission time.
        public string UserEmail { get; set; } = null!;

        // Topic selected by the user.
        public string Topic { get; set; } = null!;

        // Subject provided by the user.
        public string Subject { get; set; } = null!;

        // Message body provided by the user.
        public string Message { get; set; } = null!;

        // UTC creation time.
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
