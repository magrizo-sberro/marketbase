using System;
using System.Threading.Tasks;
using MarketBase.Api.Dtos.Contact;
using MarketBase.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MarketBase.Api.Controllers
{
    /*
     * This controller allows authenticated users to send contact messages.
     * It resolves user identity from claims and delegates validation and persistence to ContactMessagesService.
     */
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ContactMessagesController : BaseApiController
    {
        private readonly ContactMessagesService _contactService;

        // This constructor injects ContactMessagesService for message persistence.
        public ContactMessagesController(ContactMessagesService contactService)
        {
            _contactService = contactService;
        }

        // This function creates a new contact message for the authenticated user.
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateContactMessageRequest request)
        {
            try
            {
                var userId = GetCurrentUserId();
                var email = GetCurrentUserEmail();

                await _contactService.CreateMessageAsync(userId ?? string.Empty, email ?? string.Empty, request);

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }
}