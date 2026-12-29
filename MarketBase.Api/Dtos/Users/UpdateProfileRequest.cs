namespace MarketBase.Api.Dtos.Users
{
    // This DTO represents the request body for updating the current user's profile.
    public class UpdateProfileRequest
    {
        // Contact email update value.
        public string? ContactEmail { get; set; }

        // Contact phone update value.
        public string? ContactPhone { get; set; }

        // Flag that controls whether the email is exposed on listing details when available.
        public bool ShowEmailInListings { get; set; }

        // Flag that controls whether the phone is exposed on listing details when available.
        public bool ShowPhoneInListings { get; set; }

        // User region update value.
        public string? Region { get; set; }

        // User profile note update value.
        public string? ProfileNote { get; set; }
    }
}
