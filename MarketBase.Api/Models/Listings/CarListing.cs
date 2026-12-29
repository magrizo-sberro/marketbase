namespace MarketBase.Api.Models.Listings
{
    /*
     * This model represents a car listing and extends ListingBase with car-specific fields.
     * These fields are stored alongside the base listing fields in the same MongoDB document.
     */
    public class CarListing : ListingBase
    {
        // Car manufacturer.
        public string Manufacturer { get; set; } = null!;

        // Car model name.
        public string Model { get; set; } = null!;

        // Manufacturing year.
        public int Year { get; set; }

        // Total mileage in kilometers.
        public int Mileage { get; set; }

        // Transmission type.
        public string GearboxType { get; set; } = null!;

        // Ownership count (1, 2, 3...).
        public int OwnershipNumber { get; set; }
    }
}
