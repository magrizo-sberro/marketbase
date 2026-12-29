namespace MarketBase.Api.Dtos.Listings.Create
{
    // This DTO represents the request body for creating a computer listing and extends CreateListingRequestBase.
    public class CreateComputerListingRequest : CreateListingRequestBase
    {
        // Computer brand.
        public string Brand { get; set; } = null!;

        // Computer model.
        public string Model { get; set; } = null!;

        // Computer CPU model.
        public string Cpu { get; set; } = null!;

        // Computer RAM capacity in gigabytes.
        public int RamGb { get; set; }

        // Computer storage capacity in gigabytes.
        public int StorageGb { get; set; }
    }
}
