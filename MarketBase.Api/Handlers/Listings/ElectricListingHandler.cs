using System;
using System.Collections.Generic;
using MarketBase.Api.Dtos.Listings.Create;
using MarketBase.Api.Dtos.Listings.Update;
using MarketBase.Api.Models.Listings;
using MongoDB.Bson;
using MongoDB.Driver;

namespace MarketBase.Api.Handlers.Listings
{
    /*
     * This handler maps electronics listing DTOs and builds electronics-specific search filters.
     * Filter matching is designed to work with the predefined UI option lists for this category.
     */
    public class ElectricListingHandler : ListingHandlerBase<CreateElectricListingRequest, UpdateElectricListingRequest, ElectricListing>
    {
        public override string CategoryKey => "electronics";

        // This function maps electronics-specific fields during listing creation.
        protected override void MapSpecificCreate(CreateElectricListingRequest request, ElectricListing listing)
        {
            if (string.IsNullOrWhiteSpace(request.ProductType) ||
                string.IsNullOrWhiteSpace(request.Brand) ||
                string.IsNullOrWhiteSpace(request.Model) ||
                (request.PurchaseYear <= 0 || request.PurchaseYear > DateTime.UtcNow.Year) ||
                (request.WarrantyMonths.HasValue && request.WarrantyMonths.Value < 0))
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            listing.ProductType = request.ProductType;
            listing.Brand = request.Brand;
            listing.Model = request.Model;
            listing.PurchaseYear = request.PurchaseYear;
            listing.WarrantyMonths = request.WarrantyMonths;
        }

        // This function maps electronics-specific fields during listing update.
        protected override void MapSpecificUpdate(UpdateElectricListingRequest request, ElectricListing listing)
        {
            if (request.ProductType != null)
            {
                if (string.IsNullOrWhiteSpace(request.ProductType))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.ProductType = request.ProductType;
            }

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

            if (request.PurchaseYear.HasValue)
            {
                if (request.PurchaseYear.Value <= 0 || request.PurchaseYear.Value > DateTime.UtcNow.Year)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.PurchaseYear = request.PurchaseYear.Value;
            }

            if (request.WarrantyMonths.HasValue)
            {
                if (request.WarrantyMonths.Value < 0)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.WarrantyMonths = request.WarrantyMonths.Value;
            }
        }

        // This function builds electronics-specific MongoDB filters based on the dynamic filter dictionary.
        protected override FilterDefinition<ListingBase>? BuildSpecificFilter(Dictionary<string, string> filters)
        {
            var listingFilterBuilder = Builders<ListingBase>.Filter;
            var electronicsFilterBuilder = Builders<ElectricListing>.Filter;

            var combinedFilter = listingFilterBuilder.Empty;
            var hasAnyFilter = false;

            if (filters.TryGetValue("productType", out var productType) && !string.IsNullOrWhiteSpace(productType))
            {
                combinedFilter &= listingFilterBuilder.OfType<ElectricListing>(
                    electronicsFilterBuilder.Eq(listing => listing.ProductType, productType));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("brand", out var brand) && !string.IsNullOrWhiteSpace(brand))
            {
                combinedFilter &= listingFilterBuilder.OfType<ElectricListing>(
                    electronicsFilterBuilder.Eq(listing => listing.Brand, brand));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("model", out var model) && !string.IsNullOrWhiteSpace(model))
            {
                combinedFilter &= listingFilterBuilder.OfType<ElectricListing>(
                    electronicsFilterBuilder.Regex(listing => listing.Model, new BsonRegularExpression(model, RegexCaseInsensitive)));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("purchaseYear", out var purchaseYearText) &&
                int.TryParse(purchaseYearText, out var purchaseYear))
            {
                combinedFilter &= listingFilterBuilder.OfType<ElectricListing>(
                    electronicsFilterBuilder.Eq(listing => listing.PurchaseYear, purchaseYear));
                hasAnyFilter = true;
            }

            return hasAnyFilter ? combinedFilter : null;
        }
    }
}
