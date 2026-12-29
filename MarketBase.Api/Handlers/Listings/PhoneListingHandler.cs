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
     * This handler maps phone listing DTOs and builds phone-specific search filters.
     * Filter matching is designed to work with the predefined UI option lists for this category.
     */
    public class PhoneListingHandler : ListingHandlerBase<CreatePhoneListingRequest, UpdatePhoneListingRequest, PhoneListing>
    {
        public override string CategoryKey => "phones";

        // This function maps phone-specific fields during listing creation.
        protected override void MapSpecificCreate(CreatePhoneListingRequest request, PhoneListing listing)
        {
            if (string.IsNullOrWhiteSpace(request.Brand) ||
                string.IsNullOrWhiteSpace(request.Model) ||
                request.StorageGb <= 0)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            listing.Brand = request.Brand;
            listing.Model = request.Model;
            listing.StorageGb = request.StorageGb;
        }

        // This function maps phone-specific fields during listing update.
        protected override void MapSpecificUpdate(UpdatePhoneListingRequest request, PhoneListing listing)
        {
            if (request.Brand != null)
            {
                if (string.IsNullOrWhiteSpace(request.Brand))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Brand = request.Brand;
            }

            if (request.Model != null)
            {
                if (string.IsNullOrWhiteSpace(request.Model))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Model = request.Model;
            }

            if (request.StorageGb.HasValue)
            {
                if (request.StorageGb.Value <= 0)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.StorageGb = request.StorageGb.Value;
            }
        }

        // This function builds phone-specific MongoDB filters based on the dynamic filter dictionary.
        protected override FilterDefinition<ListingBase>? BuildSpecificFilter(Dictionary<string, string> filters)
        {
            var listingFilterBuilder = Builders<ListingBase>.Filter;
            var phoneFilterBuilder = Builders<PhoneListing>.Filter;

            var combinedFilter = listingFilterBuilder.Empty;
            var hasAnyFilter = false;

            if (filters.TryGetValue("brand", out var brand) && !string.IsNullOrWhiteSpace(brand))
            {
                combinedFilter &= listingFilterBuilder.OfType<PhoneListing>(
                    phoneFilterBuilder.Eq(listing => listing.Brand, brand));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("model", out var model) && !string.IsNullOrWhiteSpace(model))
            {
                combinedFilter &= listingFilterBuilder.OfType<PhoneListing>(
                    phoneFilterBuilder.Regex(listing => listing.Model, new BsonRegularExpression(model, RegexCaseInsensitive)));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("storageGb", out var storageGbText) &&
                int.TryParse(storageGbText, out var storageGb))
            {
                combinedFilter &= listingFilterBuilder.OfType<PhoneListing>(
                    phoneFilterBuilder.Eq(listing => listing.StorageGb, storageGb));
                hasAnyFilter = true;
            }

            return hasAnyFilter ? combinedFilter : null;
        }
    }
}
