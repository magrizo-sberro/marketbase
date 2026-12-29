namespace MarketBase.Api.Dtos.Listings.Update
{
    // This DTO represents the request body for updating a book listing and extends UpdateListingRequestBase.
    public class UpdateBookListingRequest : UpdateListingRequestBase
    {
        // Book author update value.
        public string? Author { get; set; }

        // Book genre update value.
        public string? Genre { get; set; }

        // Book language update value.
        public string? Language { get; set; }

        // Book series name update value.
        public string? Series { get; set; }

        // Book volume number update value.
        public int? Volume { get; set; }

        // Total number of pages update value.
        public int? Pages { get; set; }
    }
}
