namespace MarketBase.Api.Dtos.Listings.Create
{
    // This DTO represents the request body for creating a book listing and extends CreateListingRequestBase.
    public class CreateBookListingRequest : CreateListingRequestBase
    {
        // Book author.
        public string Author { get; set; } = null!;

        // Book genre.
        public string Genre { get; set; } = null!;

        // Book language.
        public string Language { get; set; } = null!;

        // Optional book series name.
        public string? Series { get; set; }

        // Optional book volume number.
        public int? Volume { get; set; }

        // Total number of pages.
        public int Pages { get; set; }
    }
}
