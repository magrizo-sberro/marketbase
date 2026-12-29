using MarketBase.Api.Dtos.Listings;
using MarketBase.Api.Models.Listings;

namespace MarketBase.Api.Mappers
{
    /*
     * This mapper converts ListingBase entities into ListingDto objects for API responses.
     * It maps base fields explicitly and adds derived fields into DynamicFields using reflection.
     */
    public static class ListingListItemMapper
    {
        /*
         * This function maps a single ListingBase entity to a ListingDto.
         * It requires a resolved CategoryKey because the client uses it for badge and dynamic UI logic.
         */
        public static ListingDto MapToDto(ListingBase listing, string? categoryKey)
        {
            if (listing == null)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            if (string.IsNullOrWhiteSpace(categoryKey))
            {
                throw new ArgumentException("לא ניתן לקבוע קטגוריה עבור המודעה.");
            }

            var dto = new ListingDto
            {
                Id = listing.Id,
                CategoryId = listing.CategoryId,
                CategoryKey = categoryKey,
                SellerId = listing.SellerId,
                Title = listing.Title,
                Description = listing.Description,
                MainImageUrl = listing.MainImageUrl,
                AdditionalImageUrls = listing.AdditionalImageUrls ?? new List<string>(),
                Price = listing.Price,
                LikesCount = listing.LikesCount,
                Region = listing.Region,
                CreatedAt = listing.CreatedAt,
                UpdatedAt = listing.UpdatedAt
            };

            // This collects public instance properties from the runtime listing type (including derived type fields).
            var listingRuntimeProperties = listing.GetType().GetProperties();

            // This adds derived-type fields (e.g., CarListing.Year) into DynamicFields, while skipping ListingBase fields.
            foreach (var propertyInfo in listingRuntimeProperties)
            {
                if (propertyInfo.DeclaringType == typeof(ListingBase))
                {
                    continue;
                }

                if (propertyInfo.GetIndexParameters().Length > 0)
                {
                    continue;
                }

                var propertyValue = propertyInfo.GetValue(listing);
                if (propertyValue == null)
                {
                    continue;
                }

                // This uses the API JSON naming policy so DynamicFields keys match the serialized output.
                var camelCaseFieldName = ApiJsonOptions.Default.PropertyNamingPolicy?.ConvertName(propertyInfo.Name) ?? propertyInfo.Name;
                dto.DynamicFields[camelCaseFieldName] = propertyValue;
            }

            return dto;
        }

        
        // This function maps listings into ListingDto objects using a pre-resolved CategoryKey per CategoryId.
        public static List<ListingDto> MapToList(IEnumerable<ListingBase> listings, IReadOnlyDictionary<string, string> categoryKeyByCategoryId)
        {
            if (categoryKeyByCategoryId == null)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            var listingList = listings?.ToList() ?? new List<ListingBase>();
            if (listingList.Count == 0)
            {
                return new List<ListingDto>();
            }

            var mappedDtos = new List<ListingDto>(listingList.Count);

            foreach (var listing in listingList)
            {
                if (listing == null)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                if (string.IsNullOrWhiteSpace(listing.CategoryId))
                {
                    throw new ArgumentException("לא ניתן לקבוע קטגוריה עבור אחת או יותר מהמודעות.");
                }

                if (!categoryKeyByCategoryId.TryGetValue(listing.CategoryId, out var categoryKey) || string.IsNullOrWhiteSpace(categoryKey))
                {
                    throw new ArgumentException("לא ניתן לקבוע קטגוריה עבור אחת או יותר מהמודעות.");
                }

                mappedDtos.Add(MapToDto(listing, categoryKey));
            }

            return mappedDtos;
        }

        /*
         * This function enriches the listing DTO for the detailed view.
         * It adds seller-related fields only when allowed by the seller's privacy settings.
         */
        public static ListingDto MapToDtoWithSeller(ListingBase listing, string? categoryKey, Api.Models.UserModel? seller)
        {
            var dto = MapToDto(listing, categoryKey);

            if (seller == null)
            {
                return dto;
            }

            dto.DynamicFields["sellerName"] = seller.FullName;
            dto.DynamicFields["profileNote"] = seller.ProfileNote;

            if (seller.ShowPhoneInListings)
            {
                dto.DynamicFields["contactPhone"] = seller.ContactPhone;
            }

            if (seller.ShowEmailInListings)
            {
                dto.DynamicFields["contactEmail"] = !string.IsNullOrWhiteSpace(seller.ContactEmail) ? seller.ContactEmail : seller.Email;
            }

            return dto;
        }
    }
}
