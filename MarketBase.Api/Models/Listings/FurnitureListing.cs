namespace MarketBase.Api.Models.Listings
{
    /*
     * This model represents a furniture listing and extends ListingBase with furniture-specific fields.
     * These fields are stored alongside the base listing fields in the same MongoDB document.
     */
    public class FurnitureListing : ListingBase
    {
        // Furniture type selected by the user (e.g., sofa, bed, wardrobe).
        public string FurnitureType { get; set; } = null!;

        // Main color selected by the user.
        public string Color { get; set; } = null!;

        // Free-text dimensions description provided by the user.
        public string Dimensions { get; set; } = null!;
    }
}
