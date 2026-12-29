namespace MarketBase.Api.Handlers.Contexts
{
    /*
     * This context object provides server-controlled values required for listing creation.
     * It keeps handler method signatures small while passing authenticated seller data.
     */
    public sealed class ListingCreationContext
    {
        // This property contains the authenticated seller user id.
        public string SellerId { get; init; } = null!;

        // This property contains the seller region taken from the user profile.
        public string SellerRegion { get; init; } = null!;
    }
}
