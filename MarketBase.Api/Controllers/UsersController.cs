using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using MarketBase.Api.Dtos.Users;
using MarketBase.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MarketBase.Api.Controllers
{
    /*
     * This controller exposes user endpoints for sync and profile management.
     * Authentication is based on Firebase ID tokens and resolved through BaseApiController helpers.
     */
    [ApiController]
    [Route("api/users")]
    [Authorize]
    public class UsersController : BaseApiController
    {
        private readonly UsersService _usersService;

        public UsersController(UsersService usersService)
        {
            _usersService = usersService;
        }

        // This function returns the current authenticated user's profile.
        [HttpGet("me")]
        public async Task<IActionResult> GetCurrentUser()
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                var user = await _usersService.GetUserByIdAsync(userId);
                if (user == null)
                {
                    return NotFound(new { error = "משתמש לא נמצא." });
                }

                return Ok(user);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        /*
         * This function syncs the authenticated user into MongoDB after Firebase authentication.
         * It reads the user identity from the token and uses the request body for profile fields only.
         */
        [HttpPost("sync")]
        public async Task<IActionResult> SyncUserFromFirebase([FromBody] SyncUserRequest request)
        {
            try
            {
                var userId = GetCurrentUserId();
                var emailFromToken = GetCurrentUserEmail();

                if (string.IsNullOrWhiteSpace(userId) || string.IsNullOrWhiteSpace(emailFromToken))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                if (request == null || string.IsNullOrWhiteSpace(request.FullName))
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                var user = await _usersService.SyncUserAsync(userId, emailFromToken, request.FullName);
                return Ok(user);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        /*
         * This function updates the current user's profile.
         * It validates basic UI rules and delegates persistence to UsersService.
         */
        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
        {
            try
            {
                var userId = GetCurrentUserId();
                if (string.IsNullOrWhiteSpace(userId))
                {
                    return Unauthorized(new { error = "לא ניתן לזהות את המשתמש." });
                }

                if (request == null)
                {
                    throw new ArgumentException("הבקשה אינה תקינה.");
                }

                if (!request.ShowEmailInListings && !request.ShowPhoneInListings)
                {
                    throw new ArgumentException("יש לבחור לפחות אמצעי יצירת קשר אחד להצגה.");
                }

                if (!string.IsNullOrWhiteSpace(request.ProfileNote) && request.ProfileNote.Length > 80)
                {
                    throw new ArgumentException("הערת פרופיל לא יכולה להיות ארוכה מ-80 תווים.");
                }

                await _usersService.UpdateProfileAsync(userId, request);

                var updatedUser = await _usersService.GetUserByIdAsync(userId);
                if (updatedUser == null)
                {
                    return NotFound(new { error = "משתמש לא נמצא." });
                }

                return Ok(updatedUser);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }
}
