using System;
using System.Collections.Generic;
using MarketBase.Api.Handlers.Contexts;
using MarketBase.Api.Models.Listings;
using MongoDB.Driver;

namespace MarketBase.Api.Handlers.Listings
{
    /*
     * This interface defines the contract for category-specific listing handlers.
     * Handlers map create/update DTOs and build dynamic MongoDB filters per category.
     */
    public interface IListingHandler
    {
        // This property returns the stable category key used for handler resolution.
        string CategoryKey { get; }

        // This property returns the expected DTO type for create requests.
        Type CreateRequestType { get; }

        // This property returns the expected DTO type for update requests.
        Type UpdateRequestType { get; }

        // This function creates a new listing instance from a create DTO and server-controlled context.
        ListingBase CreateFromRequest(object requestObj, ListingCreationContext context);

        // This function updates an existing listing instance from an update DTO.
        void UpdateFromRequest(ListingBase existing, object requestObj);

        // This function builds a MongoDB filter for dynamic search parameters.
        FilterDefinition<ListingBase> BuildFilter(Dictionary<string, string> filters);
    }
}
