using System;
using System.Collections.Generic;
using MongoDB.Bson;
using MongoDB.Driver;
using MarketBase.Api.Dtos.Listings.Create;
using MarketBase.Api.Dtos.Listings.Update;
using MarketBase.Api.Models.Listings;

namespace MarketBase.Api.Handlers.Listings
{
    /*
     * This handler maps book listing DTOs and builds book-specific search filters.
     * Filter matching is designed to work with the predefined UI option lists for this category.
     */
    public class BookListingHandler : ListingHandlerBase<CreateBookListingRequest, UpdateBookListingRequest, BookListing>
    {
        public override string CategoryKey => "books";

        // This function maps book-specific fields during listing creation.
        protected override void MapSpecificCreate(CreateBookListingRequest request, BookListing listing)
        {
            var hasSeries = request.Series != null;
            var hasVolume = request.Volume.HasValue;

            if (string.IsNullOrWhiteSpace(request.Author) ||
                string.IsNullOrWhiteSpace(request.Genre) ||
                string.IsNullOrWhiteSpace(request.Language) ||
                request.Pages <= 0 ||
                (hasSeries != hasVolume) ||
                (hasSeries && string.IsNullOrWhiteSpace(request.Series)) ||
                (hasVolume && request.Volume!.Value <= 0))
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            listing.Author = request.Author;
            listing.Genre = request.Genre;
            listing.Language = request.Language;
            listing.Series = request.Series;
            listing.Volume = request.Volume;
            listing.Pages = request.Pages;
        }

        // This function maps book-specific fields during listing update.
        protected override void MapSpecificUpdate(UpdateBookListingRequest request, BookListing listing)
        {
            if (request.Author != null)
            {
                if (string.IsNullOrWhiteSpace(request.Author))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Author = request.Author;
            }

            if (request.Genre != null)
            {
                if (string.IsNullOrWhiteSpace(request.Genre))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Genre = request.Genre;
            }

            if (request.Language != null)
            {
                if (string.IsNullOrWhiteSpace(request.Language))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Language = request.Language;
            }

            var hasSeries = request.Series != null;
            var hasVolume = request.Volume.HasValue;

            if (hasSeries != hasVolume)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            /*
             * Series and Volume must always be handled together.
             * If both fields are provided in the update request, the handler applies one of these actions:
             * Delete: Series is empty/whitespace and Volume equals 0 (both fields are cleared).
             * Update: Series is non-empty and Volume is greater than 0 (both fields are updated).
             */
            if (hasSeries)
            {
                var seriesText = request.Series!;
                var volumeValue = request.Volume!.Value;

                var isDeleteSeriesAndVolume = string.IsNullOrWhiteSpace(seriesText) && volumeValue == 0;
                var isUpdateSeriesAndVolume = !string.IsNullOrWhiteSpace(seriesText) && volumeValue > 0;

                if (isDeleteSeriesAndVolume)
                {
                    listing.Series = null;
                    listing.Volume = null;
                }
                else if (isUpdateSeriesAndVolume)
                {
                    listing.Series = seriesText;
                    listing.Volume = volumeValue;
                }
                else
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }
            }

            if (request.Pages.HasValue)
            {
                if (request.Pages.Value <= 0)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Pages = request.Pages.Value;
            }
        }

        // This function builds book-specific MongoDB filters based on the dynamic filter dictionary.
        protected override FilterDefinition<ListingBase>? BuildSpecificFilter(Dictionary<string, string> filters)
        {
            var listingFilterBuilder = Builders<ListingBase>.Filter;
            var bookFilterBuilder = Builders<BookListing>.Filter;

            var combinedFilter = listingFilterBuilder.Empty;
            var hasAnyFilter = false;

            if (filters.TryGetValue("author", out var author) && !string.IsNullOrWhiteSpace(author))
            {
                combinedFilter &= listingFilterBuilder.OfType<BookListing>(
                    bookFilterBuilder.Regex(listing => listing.Author, new BsonRegularExpression(author, RegexCaseInsensitive)));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("genre", out var genre) && !string.IsNullOrWhiteSpace(genre))
            {
                combinedFilter &= listingFilterBuilder.OfType<BookListing>(
                    bookFilterBuilder.Eq(listing => listing.Genre, genre));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("language", out var language) && !string.IsNullOrWhiteSpace(language))
            {
                combinedFilter &= listingFilterBuilder.OfType<BookListing>(
                    bookFilterBuilder.Eq(listing => listing.Language, language));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("series", out var series) && !string.IsNullOrWhiteSpace(series))
            {
                combinedFilter &= listingFilterBuilder.OfType<BookListing>(
                    bookFilterBuilder.Regex(listing => listing.Series, new BsonRegularExpression(series, RegexCaseInsensitive)));
                hasAnyFilter = true;
            }

            return hasAnyFilter ? combinedFilter : null;
        }
    }
}
