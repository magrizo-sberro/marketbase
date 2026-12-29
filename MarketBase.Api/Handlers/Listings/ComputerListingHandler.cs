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
     * This handler maps computer listing DTOs and builds computer-specific search filters.
     * Filter matching is designed to work with the predefined UI option lists for this category.
     */
    public class ComputerListingHandler : ListingHandlerBase<CreateComputerListingRequest, UpdateComputerListingRequest, ComputerListing>
    {
        public override string CategoryKey => "computers";

        // This function maps computer-specific fields during listing creation.
        protected override void MapSpecificCreate(CreateComputerListingRequest request, ComputerListing listing)
        {
            if (string.IsNullOrWhiteSpace(request.Brand) ||
                string.IsNullOrWhiteSpace(request.Model) ||
                string.IsNullOrWhiteSpace(request.Cpu) ||
                request.RamGb <= 0 ||
                request.StorageGb <= 0)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            listing.Brand = request.Brand;
            listing.Model = request.Model;
            listing.Cpu = request.Cpu;
            listing.RamGb = request.RamGb;
            listing.StorageGb = request.StorageGb;
        }

        // This function maps computer-specific fields during listing update.
        protected override void MapSpecificUpdate(UpdateComputerListingRequest request, ComputerListing listing)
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

            if (request.Cpu != null)
            {
                if (string.IsNullOrWhiteSpace(request.Cpu))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Cpu = request.Cpu;
            }

            if (request.RamGb.HasValue)
            {
                if (request.RamGb.Value <= 0)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.RamGb = request.RamGb.Value;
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

        // This function builds computer-specific MongoDB filters based on the dynamic filter dictionary.
        protected override FilterDefinition<ListingBase>? BuildSpecificFilter(Dictionary<string, string> filters)
        {
            var listingFilterBuilder = Builders<ListingBase>.Filter;
            var computerFilterBuilder = Builders<ComputerListing>.Filter;

            var combinedFilter = listingFilterBuilder.Empty;
            var hasAnyFilter = false;

            if (filters.TryGetValue("brand", out var brand) && !string.IsNullOrWhiteSpace(brand))
            {
                combinedFilter &= listingFilterBuilder.OfType<ComputerListing>(
                    computerFilterBuilder.Eq(listing => listing.Brand, brand));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("model", out var model) && !string.IsNullOrWhiteSpace(model))
            {
                combinedFilter &= listingFilterBuilder.OfType<ComputerListing>(
                    computerFilterBuilder.Regex(listing => listing.Model, new BsonRegularExpression(model, RegexCaseInsensitive)));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("cpu", out var cpu) && !string.IsNullOrWhiteSpace(cpu))
            {
                combinedFilter &= listingFilterBuilder.OfType<ComputerListing>(
                    computerFilterBuilder.Eq(listing => listing.Cpu, cpu));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("ramGb", out var ramGbText) && int.TryParse(ramGbText, out var ramGb))
            {
                combinedFilter &= listingFilterBuilder.OfType<ComputerListing>(
                    computerFilterBuilder.Eq(listing => listing.RamGb, ramGb));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("storageGb", out var storageGbText) && int.TryParse(storageGbText, out var storageGb))
            {
                combinedFilter &= listingFilterBuilder.OfType<ComputerListing>(
                    computerFilterBuilder.Eq(listing => listing.StorageGb, storageGb));
                hasAnyFilter = true;
            }

            return hasAnyFilter ? combinedFilter : null;
        }
    }
}
