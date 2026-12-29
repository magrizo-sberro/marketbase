namespace MarketBase.Api.Dtos.Listings.Create
{
    // This DTO represents the request body for creating a phone listing and extends CreateListingRequestBase.
    public class CreatePhoneListingRequest : CreateListingRequestBase
    {
        // Phone brand.
        public string Brand { get; set; } = null!;

        // Phone model.
        public string Model { get; set; } = null!;

        // Phone storage capacity in gigabytes.
        public int StorageGb { get; set; }
    }
}
