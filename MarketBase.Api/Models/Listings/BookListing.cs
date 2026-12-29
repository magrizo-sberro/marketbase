namespace MarketBase.Api.Models.Listings
{
    /*
     * This model represents a book listing and extends ListingBase with book-specific fields.
     * These fields are serialized into MongoDB as part of the same listings document.
     */
    public class BookListing : ListingBase
    {
        // Author name.
        public string Author { get; set; } = null!;

        // Book genre.
        public string Genre { get; set; } = null!;

        // Book language.
        public string Language { get; set; } = null!;

        // Series name when the book is part of a series.
        public string? Series { get; set; }

        // Series volume number when applicable.
        public int? Volume { get; set; }

        // Total number of pages.
        public int Pages { get; set; }
    }
}
