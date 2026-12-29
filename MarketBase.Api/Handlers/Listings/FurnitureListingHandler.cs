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
     * This handler maps furniture listing DTOs and builds furniture-specific search filters.
     * Filter matching is designed to work with the predefined UI option lists for this category.
     */
    public class FurnitureListingHandler : ListingHandlerBase<CreateFurnitureListingRequest, UpdateFurnitureListingRequest, FurnitureListing>
    {
        public override string CategoryKey => "furniture";

        // This function maps furniture-specific fields during listing creation.
        protected override void MapSpecificCreate(CreateFurnitureListingRequest request, FurnitureListing listing)
        {
            if (string.IsNullOrWhiteSpace(request.FurnitureType) ||
                string.IsNullOrWhiteSpace(request.Color) ||
                string.IsNullOrWhiteSpace(request.Dimensions))
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            listing.FurnitureType = request.FurnitureType;
            listing.Color = request.Color;
            listing.Dimensions = request.Dimensions;
        }

        // This function maps furniture-specific fields during listing update.
        protected override void MapSpecificUpdate(UpdateFurnitureListingRequest request, FurnitureListing listing)
        {
            if (request.FurnitureType != null)
            {
                if (string.IsNullOrWhiteSpace(request.FurnitureType))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.FurnitureType = request.FurnitureType;
            }

            if (request.Color != null)
            {
                if (string.IsNullOrWhiteSpace(request.Color))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Color = request.Color;
            }

            if (request.Dimensions != null)
            {
                if (string.IsNullOrWhiteSpace(request.Dimensions))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                listing.Dimensions = request.Dimensions;
            }
        }

        // This function builds furniture-specific MongoDB filters based on the dynamic filter dictionary.
        protected override FilterDefinition<ListingBase>? BuildSpecificFilter(Dictionary<string, string> filters)
        {
            var listingFilterBuilder = Builders<ListingBase>.Filter;
            var furnitureFilterBuilder = Builders<FurnitureListing>.Filter;

            var combinedFilter = listingFilterBuilder.Empty;
            var hasAnyFilter = false;

            if (filters.TryGetValue("furnitureType", out var furnitureType) && !string.IsNullOrWhiteSpace(furnitureType))
            {
                combinedFilter &= listingFilterBuilder.OfType<FurnitureListing>(
                    furnitureFilterBuilder.Eq(listing => listing.FurnitureType, furnitureType));
                hasAnyFilter = true;
            }

            if (filters.TryGetValue("color", out var color) && !string.IsNullOrWhiteSpace(color))
            {
                combinedFilter &= listingFilterBuilder.OfType<FurnitureListing>(
                    furnitureFilterBuilder.Eq(listing => listing.Color, color));
                hasAnyFilter = true;
            }

            return hasAnyFilter ? combinedFilter : null;
        }
    }
}
