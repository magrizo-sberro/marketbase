namespace MarketBase.Api.Dtos.Listings.Update
{
    // This DTO represents the request body for updating an electric product listing and extends UpdateListingRequestBase.
    public class UpdateElectricListingRequest : UpdateListingRequestBase
    {
        // Electric product brand update value.
        public string? Brand { get; set; }

        // Electric product type update value.
        public string? ProductType { get; set; }

        // Electric product model update value.
        public string? Model { get; set; }

        // Electric product purchase year update value.
        public int? PurchaseYear { get; set; }

        // Electric product warranty duration update value in months.
        public int? WarrantyMonths { get; set; }
    }
}
