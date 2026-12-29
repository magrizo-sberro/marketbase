namespace MarketBase.Api.Dtos.Listings.Create
{
    // This DTO represents the request body for creating a car listing and extends CreateListingRequestBase.
    public class CreateCarListingRequest : CreateListingRequestBase
    {
        // Car manufacturer.
        public string Manufacturer { get; set; } = null!;

        // Car model.
        public string Model { get; set; } = null!;

        // Car model year.
        public int Year { get; set; }

        // Car mileage in kilometers.
        public int Mileage { get; set; }

        // Car gearbox type.
        public string GearboxType { get; set; } = null!;

        // Car ownership number.
        public int OwnershipNumber { get; set; }
    }
}
