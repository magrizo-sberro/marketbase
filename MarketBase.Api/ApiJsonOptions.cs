using System;
using System.Text.Json;

namespace MarketBase.Api
{
    /*
     * This helper keeps JSON rules consistent across the API.
     * MVC uses these rules through AddJsonOptions, and manual serialization uses Default.
     */
    public static class ApiJsonOptions
    {
        public static readonly JsonSerializerOptions Default = CreateDefault();

        // This function applies the API JSON rules to an existing JsonSerializerOptions instance.
        public static void ApplyTo(JsonSerializerOptions target)
        {
            if (target == null)
            {
                throw new ArgumentNullException(nameof(target));
            }

            target.PropertyNameCaseInsensitive = Default.PropertyNameCaseInsensitive;
            target.PropertyNamingPolicy = Default.PropertyNamingPolicy;
            target.DictionaryKeyPolicy = Default.DictionaryKeyPolicy;
        }

        // This function builds the default JsonSerializerOptions used across the API.
        private static JsonSerializerOptions CreateDefault()
        {
            return new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
                DictionaryKeyPolicy = JsonNamingPolicy.CamelCase
            };
        }
    }
}
