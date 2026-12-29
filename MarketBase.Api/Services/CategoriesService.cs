using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using MarketBase.Api.Models.Categories;
using MarketBase.Api.Settings;
using Microsoft.Extensions.Options;
using MongoDB.Bson;
using MongoDB.Driver;

namespace MarketBase.Api.Services
{
    /*
     * This service provides read access to listing categories stored in the database.
     * Categories are used by the API and the frontend for menus, pickers, and handler resolution.
     */
    public class CategoriesService
    {
        private readonly IMongoCollection<CategoryModel> _categoriesCollection;

        public CategoriesService(IMongoDatabase database, IOptions<MongoSettings> mongoOptions)
        {
            var settings = mongoOptions.Value;
            _categoriesCollection = database.GetCollection<CategoryModel>(settings.CategoriesCollectionName);
        }

        /*
         * This function returns all categories.
         * It is used by the frontend for building menus and filter UIs.
         */
        public async Task<List<CategoryModel>> GetAllAsync()
        {
            return await _categoriesCollection.Find(_ => true).ToListAsync();
        }

        /*
         * This function returns a single category by its MongoDB id.
         * It validates the ObjectId format and returns null when the category does not exist.
         */
        public async Task<CategoryModel?> GetByIdAsync(string id)
        {
            if (string.IsNullOrWhiteSpace(id))
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            if (!ObjectId.TryParse(id, out _))
            {
                throw new ArgumentException("מזהה קטגוריה אינו תקין.");
            }

            return await _categoriesCollection.Find(category => category.Id == id).FirstOrDefaultAsync();
        }

        /*
         * This function resolves category keys for multiple category ids using a single database query.
         * It returns a dictionary of category id to category key.
         */
        public async Task<Dictionary<string, string>> GetCategoryKeysByIdsAsync(IEnumerable<string> categoryIds)
        {
            if (categoryIds == null)
            {
                throw new ArgumentException("הבקשה אינה תקינה.");
            }

            var distinctCategoryIds = categoryIds
                .Where(categoryId => !string.IsNullOrWhiteSpace(categoryId))
                .Distinct(StringComparer.Ordinal)
                .ToList();

            if (distinctCategoryIds.Count == 0)
            {
                return new Dictionary<string, string>(StringComparer.Ordinal);
            }

            var categoryIdFilter = Builders<CategoryModel>.Filter.In(category => category.Id, distinctCategoryIds);
            var categories = await _categoriesCollection.Find(categoryIdFilter).ToListAsync();

            return categories
                .Where(category => !string.IsNullOrWhiteSpace(category.Id) && !string.IsNullOrWhiteSpace(category.CategoryKey))
                .ToDictionary(category => category.Id!, category => category.CategoryKey!, StringComparer.Ordinal);
        }
    }
}
