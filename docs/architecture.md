# Architecture Overview

MarketBase uses the same listing pages and API endpoints for cars, books, computers, electronics, furniture and phones. The fields on each page and the filters applied to a search depend on the category.

## Frontend

The React application uses Vite. Pages compose reusable components, hooks manage feature state and services handle API calls.

Each category has a configuration file that defines its form fields, filters and display labels. For example, the search page shows mileage for cars and storage capacity for computers. The same configuration supplies labels for the listing details page.

## Backend

The ASP.NET Core Web API targets .NET 8.

- Controllers handle HTTP requests and select the appropriate category handler.
- DTOs define request and response shapes.
- Category handlers map listing data during creation and updates and build search filters.
- Services coordinate application workflows and database access.
- Models define the documents stored in MongoDB.
- Settings classes bind configuration values.

For a search, `ListingsController` resolves the category ID to a `categoryKey` and selects the corresponding `IListingHandler` implementation. `ListingHandlerBase` provides common filters such as price and region. Each handler adds its own conditions. `ListingsService` sorts and paginates the results.

## Data Model

MongoDB stores all six listing types in the `listings` collection. Each type inherits from `ListingBase` and adds its own specifications. The MongoDB C# driver uses a discriminator to select the correct subtype when it reads a document.

The backend also stores users, favorites, categories and contact messages in collections configured through `MongoSettings`. The favorites service relies on a unique index on `(userId, listingId)` to prevent duplicate saves. The database setup instructions include the index and the six category records.

## Authentication

The client signs users in with Google through Firebase Authentication and sends a Firebase ID token with protected requests. The API validates the token and checks listing ownership before allowing an update or deletion.

Profile synchronization associates the Firebase user ID with a MongoDB profile. The profile stores marketplace preferences, including whether to display a phone number or email address on listings.

## Image Storage

The browser uploads photos directly to Firebase Storage. The API checks the bucket and the expected path for the category, image type and seller.

When a seller removes a photo or deletes a listing, the API attempts to delete the corresponding object from storage. A failed deletion can leave an unused image in the bucket.

## Category-Based Listings

The `categoryKey` in each category record connects the React configuration to the corresponding API handler. A filter needs both a field in the client configuration and a matching condition in the handler.

Adding a category involves creating its database record and frontend configuration, defining its listing model and DTOs, registering the handler with dependency injection and including the new subtype in the MongoDB mapping.

## Local Configuration

The API creates a storage client for image cleanup. Because the listing service depends on that cleanup service, a missing service account file can also prevent a public search from completing.

See [Local setup](../README.md#local-setup) for the required MongoDB and Firebase configuration and [Manual checks](../README.md#manual-checks) for the steps to verify a local installation.
