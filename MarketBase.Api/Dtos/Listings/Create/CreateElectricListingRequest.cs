namespace MarketBase.Api.Dtos.Listings.Create
{
    // This DTO represents the request body for creating an electric product listing and extends CreateListingRequestBase.
    public class CreateElectricListingRequest : CreateListingRequestBase
    {
        // Electric product brand.
        public string Brand { get; set; } = null!;

        // Electric product type.
        public string ProductType { get; set; } = null!;

        // Electric product model.
        public string Model { get; set; } = null!;

        // Electric product purchase year.
        public int PurchaseYear { get; set; }

        // Optional electric product warranty duration in months.
        public int? WarrantyMonths { get; set; }
    }
}
