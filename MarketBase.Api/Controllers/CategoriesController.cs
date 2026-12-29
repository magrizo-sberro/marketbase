using MarketBase.Api.Models.Categories;
using MarketBase.Api.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MarketBase.Api.Controllers
{
    /*
     * This controller exposes read-only endpoints for categories.
     * Categories are used by the frontend for menus, pickers, and search filters.
     */
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : ControllerBase
    {
        private readonly CategoriesService _categoriesService;

        // This constructor injects CategoriesService for category data access.
        public CategoriesController(CategoriesService categoriesService)
        {
            _categoriesService = categoriesService;
        }

        /*
         * This function returns all categories.
         * It is used by the frontend to build category menus and filter options.
         */
        [HttpGet]
        public async Task<ActionResult<List<CategoryModel>>> GetAll()
        {
            var categories = await _categoriesService.GetAllAsync();
            return Ok(categories);
        }
    }
}
