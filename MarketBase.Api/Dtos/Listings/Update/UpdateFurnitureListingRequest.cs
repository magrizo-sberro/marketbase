namespace MarketBase.Api.Dtos.Listings.Update
{
    // This DTO represents the request body for updating a furniture listing and extends UpdateListingRequestBase.
    public class UpdateFurnitureListingRequest : UpdateListingRequestBase
    {
        // Furniture type update value.
        public string? FurnitureType { get; set; }

        // Furniture color update value.
        public string? Color { get; set; }

        // Furniture dimensions update value.
        public string? Dimensions { get; set; }
    }
}
