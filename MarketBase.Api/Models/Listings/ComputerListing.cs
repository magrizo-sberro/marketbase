namespace MarketBase.Api.Models.Listings
{
    /*
     * This model represents a computer listing and extends ListingBase with computer-specific fields.
     * These fields are stored alongside the base listing fields in the same MongoDB document.
     */
    public class ComputerListing : ListingBase
    {
        // Computer brand/manufacturer.
        public string Brand { get; set; } = null!;

        // Model name provided by the manufacturer.
        public string Model { get; set; } = null!;

        // CPU family/model (e.g., Intel Core i5).
        public string Cpu { get; set; } = null!;

        // RAM capacity in GB.
        public int RamGb { get; set; }

        // Storage capacity in GB.
        public int StorageGb { get; set; }
    }
}
