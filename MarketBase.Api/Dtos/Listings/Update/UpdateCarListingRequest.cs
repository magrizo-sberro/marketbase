namespace MarketBase.Api.Dtos.Listings.Update
{
    // This DTO represents the request body for updating a car listing and extends UpdateListingRequestBase.
    public class UpdateCarListingRequest : UpdateListingRequestBase
    {
        // Car manufacturer update value.
        public string? Manufacturer { get; set; }

        // Car model update value.
        public string? Model { get; set; }

        // Car model year update value.
        public int? Year { get; set; }

        // Car mileage update value in kilometers.
        public int? Mileage { get; set; }

        // Car gearbox type update value.
        public string? GearboxType { get; set; }

        // Car ownership number update value.
        public int? OwnershipNumber { get; set; }
    }
}
