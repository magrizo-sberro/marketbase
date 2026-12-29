namespace MarketBase.Api.Models.Listings
{
    /*
     * This model represents a phone listing and extends ListingBase with phone-specific fields.
     * These fields are stored alongside the base listing fields in the same MongoDB document.
     */
    public class PhoneListing : ListingBase
    {
        // Phone brand (e.g., Apple, Samsung).
        public string Brand { get; set; } = null!;

        // Phone model name (e.g., iPhone 14 Pro, Galaxy S23).
        public string Model { get; set; } = null!;

        // Storage capacity in GB.
        public int StorageGb { get; set; }
    }
}
