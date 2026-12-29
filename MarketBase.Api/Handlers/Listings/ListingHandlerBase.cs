using System;
using System.Collections.Generic;
using System.Linq;
using MarketBase.Api.Dtos.Listings.Create;
using MarketBase.Api.Dtos.Listings.Update;
using MarketBase.Api.Handlers.Contexts;
using MarketBase.Api.Models.Listings;
using MongoDB.Bson;
using MongoDB.Driver;

namespace MarketBase.Api.Handlers.Listings
{
    /*
     * This handler provides shared logic for listing handlers.
     * It maps common fields, delegates category-specific mapping, and builds search filters.
     */
    public abstract class ListingHandlerBase<TCreate, TUpdate, TListing> : IListingHandler
        where TCreate : CreateListingRequestBase
        where TUpdate : UpdateListingRequestBase
        where TListing : ListingBase, new()
    {
        // This constant configures MongoDB regex matching to be case-insensitive.
        protected const string RegexCaseInsensitive = "i";

        public abstract string CategoryKey { get; }

        public Type CreateRequestType => typeof(TCreate);
        public Type UpdateRequestType => typeof(TUpdate);

        // This function creates a new listing from a category-specific create request and server context.
        public ListingBase CreateFromRequest(object requestObj, ListingCreationContext context)
        {
            if (requestObj is not TCreate request || context == null)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            if (string.IsNullOrWhiteSpace(context.SellerId))
            {
                throw new ArgumentException("לא ניתן לזהות את המשתמש.");
            }

            if (string.IsNullOrWhiteSpace(context.SellerRegion))
            {
                throw new ArgumentException("חובה להגדיר אזור בפרופיל לפני יצירת מודעה.");
            }

            var listing = new TListing();

            MapCommonCreate(request, listing, context);
            MapSpecificCreate(request, listing);

            listing.CreatedAt = DateTime.UtcNow;
            listing.UpdatedAt = null;

            return listing;
        }

        // This function updates an existing listing using a category-specific update request.
        public void UpdateFromRequest(ListingBase existing, object requestObj)
        {
            if (existing is not TListing listing || requestObj is not TUpdate request)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            MapCommonUpdate(request, listing);
            MapSpecificUpdate(request, listing);

            listing.UpdatedAt = DateTime.UtcNow;
        }

        // This function builds a MongoDB filter for listings search inside a category.
        public FilterDefinition<ListingBase> BuildFilter(Dictionary<string, string> filters)
        {
            var filterBuilder = Builders<ListingBase>.Filter;
            var combinedFilter = filterBuilder.Empty;

            if (filters.TryGetValue("region", out var region) && !string.IsNullOrWhiteSpace(region))
            {
                combinedFilter &= filterBuilder.Regex(
                    listing => listing.Region,
                    new BsonRegularExpression(region, RegexCaseInsensitive));
            }

            if (filters.TryGetValue("minPrice", out var minPriceText) &&
                decimal.TryParse(minPriceText, out var minPrice))
            {
                combinedFilter &= filterBuilder.Gte(listing => listing.Price, minPrice);
            }

            if (filters.TryGetValue("maxPrice", out var maxPriceText) &&
                decimal.TryParse(maxPriceText, out var maxPrice))
            {
                combinedFilter &= filterBuilder.Lte(listing => listing.Price, maxPrice);
            }

            var categorySpecificFilter = BuildSpecificFilter(filters);
            if (categorySpecificFilter != null)
            {
                combinedFilter &= categorySpecificFilter;
            }

            return combinedFilter;
        }

        // This function maps common create fields shared by all listing categories.
        protected virtual void MapCommonCreate(CreateListingRequestBase request, TListing listing, ListingCreationContext context)
        {
            listing.CategoryId = request.CategoryId;
            listing.SellerId = context.SellerId;
            listing.Region = context.SellerRegion;

            listing.Title = request.Title;
            listing.Description = request.Description ?? string.Empty;

            var mainImageUrl = request.MainImageUrl ?? string.Empty;
            var additionalImageUrls = request.AdditionalImageUrls ?? new List<string>();

            ListingImageValidator.ValidateForCreate(mainImageUrl, additionalImageUrls);

            listing.MainImageUrl = mainImageUrl;
            listing.AdditionalImageUrls = additionalImageUrls.ToList();

            if (request.Price <= 0)
            {
                throw new ArgumentException("חובה להזין מחיר גדול מ-0.");
            }

            listing.Price = request.Price;
        }

        // This function maps common update fields shared by all listing categories.
        protected virtual void MapCommonUpdate(UpdateListingRequestBase request, TListing listing)
        {
            if (!string.IsNullOrWhiteSpace(request.Title))
            {
                listing.Title = request.Title!;
            }

            if (request.Description is not null)
            {
                listing.Description = request.Description;
            }

            ListingImageValidator.ValidateForUpdate(request.MainImageUrl, request.AdditionalImageUrls);

            if (!string.IsNullOrWhiteSpace(request.MainImageUrl))
            {
                listing.MainImageUrl = request.MainImageUrl!;
            }

            if (request.AdditionalImageUrls != null)
            {
                listing.AdditionalImageUrls = request.AdditionalImageUrls.ToList();
            }

            if (request.Price.HasValue)
            {
                if (request.Price.Value <= 0)
                {
                    throw new ArgumentException("חובה להזין מחיר גדול מ-0.");
                }

                listing.Price = request.Price.Value;
            }
        }

        // This function maps category-specific fields for create.
        protected abstract void MapSpecificCreate(TCreate request, TListing listing);

        // This function maps category-specific fields for update.
        protected abstract void MapSpecificUpdate(TUpdate request, TListing listing);

        // This function builds category-specific MongoDB filters for search.
        protected abstract FilterDefinition<ListingBase>? BuildSpecificFilter(Dictionary<string, string> filters);
    }
}
