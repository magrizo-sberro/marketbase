using Google.Apis.Auth.OAuth2;
using Google.Cloud.Storage.V1;
using MarketBase.Api.Auth;
using MarketBase.Api.Handlers.Listings;
using MarketBase.Api.Services;
using MarketBase.Api.Settings;
using Microsoft.Extensions.Options;
using MongoDB.Bson.Serialization.Conventions;
using MongoDB.Driver;

namespace MarketBase.Api
{
    /*
     * This file configures the API application startup.
     * It registers MongoDB settings, domain services, listing handlers, authentication, and middleware.
     */
    public class Program
    {
        public static void Main(string[] args)
        {
            /*
             * Register MongoDB conventions for consistent field naming in documents.
             * This keeps MongoDB element names in camelCase regardless of C# property naming.
             */
            var conventionPack = new ConventionPack
            {
                new CamelCaseElementNameConvention()
            };

            ConventionRegistry.Register("MarketBaseCamelCase", conventionPack, _ => true);

            var builder = WebApplication.CreateBuilder(args);

            /*
             * Bind MongoSettings from configuration and register MongoDB client/database as singletons.
             * Domain services use IMongoDatabase to access MongoDB collections.
             */
            builder.Services.Configure<MongoSettings>(builder.Configuration.GetSection("MongoSettings"));

            builder.Services.AddSingleton<IMongoClient>(sp =>
            {
                var mongoSettings = sp.GetRequiredService<IOptions<MongoSettings>>().Value;
                return new MongoClient(mongoSettings.ConnectionString);
            });

            builder.Services.AddSingleton<IMongoDatabase>(sp =>
            {
                var mongoSettings = sp.GetRequiredService<IOptions<MongoSettings>>().Value;
                var mongoClient = sp.GetRequiredService<IMongoClient>();
                return mongoClient.GetDatabase(mongoSettings.DatabaseName);
            });

            /*
             * Register Google Cloud Storage client as a singleton for file uploads.
             * Credentials are loaded from firebase-adminsdk.json (development setup).
             */
            builder.Services.AddSingleton<StorageClient>(_ =>
            {
                var credential = GoogleCredential.FromFile("firebase-adminsdk.json");
                return StorageClient.Create(credential);
            });

            /*
             * Register domain services that encapsulate MongoDB access and business logic.
             * These are registered as singletons since they use the singleton MongoDB dependencies.
             */
            builder.Services.AddSingleton<UsersService>();
            builder.Services.AddSingleton<CategoriesService>();
            builder.Services.AddSingleton<ListingImagesService>();
            builder.Services.AddSingleton<ListingsService>();
            builder.Services.AddSingleton<FavoritesService>();
            builder.Services.AddSingleton<ContactMessagesService>();

            /*
             * Register category-specific listing handlers.
             * The correct handler is selected at runtime based on the listing category key.
             */
            builder.Services.AddSingleton<IListingHandler, CarListingHandler>();
            builder.Services.AddSingleton<IListingHandler, BookListingHandler>();
            builder.Services.AddSingleton<IListingHandler, ElectricListingHandler>();
            builder.Services.AddSingleton<IListingHandler, ComputerListingHandler>();
            builder.Services.AddSingleton<IListingHandler, PhoneListingHandler>();
            builder.Services.AddSingleton<IListingHandler, FurnitureListingHandler>();

            /*
             * Register Firebase JWT authentication for protecting API endpoints.
             * With default inbound claim mapping enabled, the Firebase "sub" claim is exposed as ClaimTypes.NameIdentifier.
             */
            builder.Services.AddFirebaseJwtAuthentication(builder.Configuration);

            /*
             * Register controllers and configure JSON serialization.
             * These rules must match ApiJsonOptions.Default to keep manual deserialization consistent with MVC.
             */
            builder.Services
                .AddControllers()
                .AddJsonOptions(options =>
                {
                    ApiJsonOptions.ApplyTo(options.JsonSerializerOptions);
                });

            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();

            /*
             * Configure CORS for development usage.
             * This allows the frontend to call the API from a different origin.
             */
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("DevCors", policy =>
                {
                    policy
                        .AllowAnyOrigin()
                        .AllowAnyHeader()
                        .AllowAnyMethod();
                });
            });

            var app = builder.Build();

            // Enable Swagger and developer exception page in development only.
            if (app.Environment.IsDevelopment())
            {
                app.UseDeveloperExceptionPage();
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseHttpsRedirection();
            app.UseCors("DevCors");

            // Set Cross-Origin-Opener-Policy to allow authentication popups when needed.
            app.Use(async (context, next) =>
            {
                context.Response.Headers.Append("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
                await next();
            });

            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();
            app.Run();
        }
    }
}
