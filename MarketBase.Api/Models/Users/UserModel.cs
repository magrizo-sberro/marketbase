using System;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace MarketBase.Api.Models
{
    /*
     * This model defines the data stored for an application user.
     * It is persisted in MongoDB and uses the Firebase UID as the document identifier.
     */
    public class UserModel
    {
        [BsonId]
        [BsonRepresentation(BsonType.String)]
        public string Id { get; set; } = null!;

        // User full name.
        public string FullName { get; set; } = null!;

        // User email from the authentication provider.
        public string Email { get; set; } = null!;

        // UTC registration time.
        public DateTime RegistrationDate { get; set; } = DateTime.UtcNow;

        // UTC last login time.
        public DateTime LastLoginDate { get; set; } = DateTime.UtcNow;

        // Optional email shown on listings (falls back to Email when missing).
        public string? ContactEmail { get; set; }

        // Optional phone shown on listings.
        public string? ContactPhone { get; set; }

        // Whether email contact details are shown on listings.
        public bool ShowEmailInListings { get; set; } = true;

        // Whether phone contact details are shown on listings.
        public bool ShowPhoneInListings { get; set; } = false;

        // Optional region for profile and listing flows.
        public string? Region { get; set; }

        // Optional note shown on the seller profile/listings.
        public string? ProfileNote { get; set; }
    }
}
