namespace MarketBase.Api.Dtos.Listings.Create
{
    // This DTO represents the request body for creating a furniture listing and extends CreateListingRequestBase.
    public class CreateFurnitureListingRequest : CreateListingRequestBase
    {
        // Furniture type.
        public string FurnitureType { get; set; } = null!;

        // Furniture color.
        public string Color { get; set; } = null!;

        // Furniture dimensions.
        public string Dimensions { get; set; } = null!;
    }
}
