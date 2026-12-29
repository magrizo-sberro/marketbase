namespace MarketBase.Api.Dtos.Listings.Update
{
    // This DTO represents the request body for updating a computer listing and extends UpdateListingRequestBase.
    public class UpdateComputerListingRequest : UpdateListingRequestBase
    {
        // Computer brand update value.
        public string? Brand { get; set; }

        // Computer model update value.
        public string? Model { get; set; }

        // Computer CPU model update value.
        public string? Cpu { get; set; }

        // Computer RAM capacity update value in gigabytes.
        public int? RamGb { get; set; }

        // Computer storage capacity update value in gigabytes.
        public int? StorageGb { get; set; }
    }
}
