namespace MarketBase.Api.Settings
{
    /*
     * This settings model binds to the MongoSettings section in appsettings.json.
     * It defines the connection details and the collection names used by the API services.
     */
    public class MongoSettings
    {
        // MongoDB connection string used to create MongoClient.
        public string ConnectionString { get; set; } = null!;

        // MongoDB database name used by the API.
        public string DatabaseName { get; set; } = null!;

        // Users collection name.
        public string UsersCollectionName { get; set; } = "users";

        // Listings collection name.
        public string ListingsCollectionName { get; set; } = "listings";

        // Categories collection name.
        public string CategoriesCollectionName { get; set; } = "categories";

        // Favorites collection name.
        public string FavoritesCollectionName { get; set; } = "favorites";

        // Contact messages collection name.
        public string ContactMessagesCollectionName { get; set; } = "contactMessages";
    }
}
