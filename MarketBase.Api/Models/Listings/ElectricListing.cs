namespace MarketBase.Api.Models.Listings
{
    /*
     * This model represents an electronics/appliance listing and extends ListingBase with category-specific fields.
     * These fields are stored alongside the base listing fields in the same MongoDB document.
     */
    public class ElectricListing : ListingBase
    {
        // Product brand/manufacturer.
        public string Brand { get; set; } = null!;

        // Appliance/product type (e.g., TV, fridge, vacuum).
        public string ProductType { get; set; } = null!;

        // Model name provided by the manufacturer.
        public string Model { get; set; } = null!;

        // Year of purchase (as provided by the seller).
        public int PurchaseYear { get; set; }

        // Warranty duration in months when applicable.
        public int? WarrantyMonths { get; set; }
    }
}
