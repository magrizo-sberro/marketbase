using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

namespace MarketBase.Api.Auth
{
    /*
     * Configures Firebase ID token authentication for the API.
     * Assumption: default ASP.NET Core inbound claim mapping is enabled,
     * so JWT "sub" is mapped into ClaimTypes.NameIdentifier before OnTokenValidated runs.
     */
    public static class FirebaseJwtAuthenticationExtensions
    {
        /*
         * This function registers JwtBearer authentication for Firebase ID tokens.
         * It configures issuer and audience validation using the configured Firebase project id.
         */
        public static IServiceCollection AddFirebaseJwtAuthentication(this IServiceCollection services, IConfiguration config)
        {
            var projectId = config["Firebase:ProjectId"];

            if (string.IsNullOrWhiteSpace(projectId))
            {
                throw new Exception("חסרה ההגדרה Firebase:ProjectId בקובץ appsettings.json");
            }

            var validIssuer = $"https://securetoken.google.com/{projectId}";

            services
                .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.Authority = validIssuer;
                    options.Audience = projectId;

                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidIssuer = validIssuer,

                        ValidateAudience = true,
                        ValidAudience = projectId,

                        ValidateLifetime = true,
                        ValidateIssuerSigningKey = true,

                        // Ensure the Firebase UID is exposed via the standard NameIdentifier claim.
                        NameClaimType = ClaimTypes.NameIdentifier
                    };

                    options.Events = new JwtBearerEvents
                    {
                        // This callback runs after token validation and ensures the UID claim exists.
                        OnTokenValidated = context =>
                        {
                            var uid = context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);

                            if (string.IsNullOrWhiteSpace(uid))
                            {
                                context.Fail("לא ניתן לזהות את המשתמש.");
                            }

                            return Task.CompletedTask;
                        }
                    };
                });

            return services;
        }
    }
}
