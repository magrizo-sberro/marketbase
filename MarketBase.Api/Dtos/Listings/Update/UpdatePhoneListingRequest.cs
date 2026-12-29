namespace MarketBase.Api.Dtos.Listings.Update
{
    // This DTO represents the request body for updating a phone listing and extends UpdateListingRequestBase.
    public class UpdatePhoneListingRequest : UpdateListingRequestBase
    {
        // Phone brand update value.
        public string? Brand { get; set; }

        // Phone model update value.
        public string? Model { get; set; }

        // Phone storage capacity update value in gigabytes.
        public int? StorageGb { get; set; }
    }
}
