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
     * This handler maps car listing DTOs and builds car-specific search filters.
     * Filter matching is designed to work with the predefined UI option lists for this category.
     */
    public class CarListingHandler : ListingHandlerBase<CreateCarListingRequest, UpdateCarListingRequest, CarListing>
    {
        public override string CategoryKey => "cars";

        // This function maps car-specific fields during listing creation.
        protected override void MapSpecificCreate(CreateCarListingRequest request, CarListing listing)
        {
            if (string.IsNullOrWhiteSpace(request.Manufacturer) ||
                string.IsNullOrWhiteSpace(request.Model) ||
                string.IsNullOrWhiteSpace(request.GearboxType) ||
                request.Year <= 0 ||
                request.Year > DateTime.UtcNow.Year ||
                request.Mileage < 0 ||
                request.OwnershipNumber <= 0)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            listing.Manufacturer = request.Manufacturer;
            listing.Model = request.Model;
            listing.Year = request.Year;
            listing.Mileage = request.Mileage;
            listing.GearboxType = request.GearboxType;
            listing.OwnershipNumber = request.OwnershipNumber;
        }

        // This function maps car-specific fields during listing update.
        protected override void MapSpecificUpdate(UpdateCarListingRequest request, CarListing listing)
        {
            if (request.Manufacturer != null)
            {
                if (string.IsNullOrWhiteSpace(request.Manufacturer))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Manufacturer = request.Manufacturer;
            }

            if (request.Model != null)
            {
                if (string.IsNullOrWhiteSpace(request.Model))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Model = request.Model;
            }

            if (request.Year.HasValue)
            {
                if (request.Year.Value <= 0 || request.Year.Value > DateTime.UtcNow.Year)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Year = request.Year.Value;
            }

            if (request.Mileage.HasValue)
            {
                if (request.Mileage.Value < 0)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Mileage = request.Mileage.Value;
            }

            if (request.GearboxType != null)
            {
                if (string.IsNullOrWhiteSpace(request.GearboxType))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.GearboxType = request.GearboxType;
            }

            if (request.OwnershipNumber.HasValue)
            {
                if (request.OwnershipNumber.Value <= 0)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.OwnershipNumber = request.OwnershipNumber.Value;
            }
        }

        // This function builds car-specific MongoDB filters based on the dynamic filter dictionary.
        protected override FilterDefinition<ListingBase>? BuildSpecificFilter(Dictionary<string, string> filters)
        {
            var listingFilterBuilder = Builders<ListingBase>.Filter;
            var carFilterBuilder = Builders<CarListing>.Filter;

            var combinedFilter = listingFilterBuilder.Empty;
            var hasAnyFilter = false;

            if (filters.TryGetValue("manufacturer", out var manufacturer) && !string.IsNullOrWhiteSpace(manufacturer))
            {
                combinedFilter &= listingFilterBuilder.OfType<CarListing>(
                    carFilterBuilder.Eq(listing => listing.Manufacturer, manufacturer));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("model", out var model) && !string.IsNullOrWhiteSpace(model))
            {
                combinedFilter &= listingFilterBuilder.OfType<CarListing>(
                    carFilterBuilder.Regex(listing => listing.Model, new BsonRegularExpression(model, RegexCaseInsensitive)));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("year", out var yearText) && int.TryParse(yearText, out var year))
            {
                combinedFilter &= listingFilterBuilder.OfType<CarListing>(
                    carFilterBuilder.Eq(listing => listing.Year, year));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("gearboxType", out var gearboxType) && !string.IsNullOrWhiteSpace(gearboxType))
            {
                combinedFilter &= listingFilterBuilder.OfType<CarListing>(
                    carFilterBuilder.Eq(listing => listing.GearboxType, gearboxType));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("minMileage", out var minMileageText) && int.TryParse(minMileageText, out var minMileage))
            {
                combinedFilter &= listingFilterBuilder.OfType<CarListing>(
                    carFilterBuilder.Gte(listing => listing.Mileage, minMileage));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("maxMileage", out var maxMileageText) && int.TryParse(maxMileageText, out var maxMileage))
            {
                combinedFilter &= listingFilterBuilder.OfType<CarListing>(
                    carFilterBuilder.Lte(listing => listing.Mileage, maxMileage));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("ownershipNumber", out var ownershipNumberText) &&
                int.TryParse(ownershipNumberText, out var ownershipNumber))
            {
                combinedFilter &= listingFilterBuilder.OfType<CarListing>(
                    carFilterBuilder.Eq(listing => listing.OwnershipNumber, ownershipNumber));
                hasAnyFilter = true;
            }

            return hasAnyFilter ? combinedFilter : null;
        }
    }
}
