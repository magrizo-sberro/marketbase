# MarketBase

MarketBase is a second-hand marketplace where buyers can search by product specifications and sellers can publish listings with photos. The interface is in Hebrew and reads right to left (RTL).

**React** (Vite) · **ASP.NET Core Web API** (C#) · **MongoDB** · **Firebase Authentication** · **Firebase Storage**

We built MarketBase as a two-person project for the Object-Oriented Programming Workshop at The Open University of Israel. The project received a grade of **90**. We updated the documentation and made minor improvements after submitting the project.

[Architecture](docs/architecture.md) · [Screenshots](#screenshot-gallery) · [Setup](#local-setup) · [Checks](#manual-checks)

<p align="center">
  <a href="docs/screenshots/08-computers-filtered-results.png"><img src="docs/screenshots/08-computers-filtered-results.png" alt="Computer search with a 512 GB storage filter and three laptops sorted by descending price" width="380"></a>
  <a href="docs/screenshots/03-create-car-listing-form-images.png"><img src="docs/screenshots/03-create-car-listing-form-images.png" alt="Car listing form with mileage, model year, a main photo and four additional photos" width="368"></a>
</p>
<p align="center"><em>Searching for a laptop and listing a car. Select either screenshot to see it at full size.</em></p>
<p align="center"><strong><a href="#screenshot-gallery">View 11 more screenshots</a></strong></p>

## Marketplace features

- **Browse** cars, books, computers, electronics, phones and furniture. Filter by region, price or product specifications, then sort and page through the results.
- **List an item** with a main photo and up to four additional images. Sellers can edit or delete their listings and set phone and email visibility preferences in their profiles.
- **Save listings** from different categories to one favorites list. Sign in with Google to manage favorites or send feedback through the contact form.

## How listings work

Buyers use the same search endpoint to filter laptops by storage capacity and cars by mileage. The 512 GB search above shows how a filter reaches MongoDB.

1. **React** uses the [computer configuration](MarketBase.Web/src/config/categories/computersConfig.js) to render `storageGb` on the listing form, in the filters and on the details page. [`useListingSearch`](MarketBase.Web/src/hooks/listings/useListingSearch.js) sends `storageGb=512` and the category ID to `GET /api/listings/search`.
2. **ASP.NET Core** injects six `IListingHandler` implementations into [`ListingsController`](MarketBase.Api/Controllers/ListingsController.cs). The controller resolves the category ID to `computers` and selects [`ComputerListingHandler`](MarketBase.Api/Handlers/Listings/ComputerListingHandler.cs). The handler adds the storage filter to the price and region filters defined in [`ListingHandlerBase`](MarketBase.Api/Handlers/Listings/ListingHandlerBase.cs). The same generic base class maps shared fields when creating or updating a listing.
3. **MongoDB** stores the six [`ListingBase` subtypes](MarketBase.Api/Models/Listings/ListingBase.cs) in one `listings` collection. The C# driver uses a discriminator to read each document as the correct type. [`ListingsService`](MarketBase.Api/Services/ListingsService.cs) sorts and paginates matching documents.

Anyone can search and view listing details. On Google sign-in, the client syncs the user's profile with the API. The API validates Firebase ID tokens for protected requests and checks ownership before updating or deleting a listing.

The browser uploads photos directly to Firebase Storage. The API checks the bucket and seller path in each image URL. It attempts to delete obsolete photos when a listing is updated or deleted.

## Screenshot gallery

Expand each section below to view additional screenshots.

<details>
<summary>Browsing and listing details (4 screenshots)</summary>

<p align="center">
  <img src="docs/screenshots/01-home-categories.png" alt="Home page with six category cards and signed-in navigation" width="820">
</p>
<p align="center"><em>The home page lets buyers choose a category.</em></p>

<p align="center">
  <img src="docs/screenshots/07-cars-filtered-results-updated-listing.png" alt="Car search with price and mileage ranges and three matching listings" width="820">
</p>
<p align="center"><em>Buyers can narrow the results by price and mileage.</em></p>

<p align="center">
  <img src="docs/screenshots/04-listing-details-tesla-gallery-specs.png" alt="Car details with a photo gallery, price, seller information and specifications" width="820">
</p>
<p align="center"><em>The seller sees an ownership notice on their own listing.</em></p>

<p align="center">
  <img src="docs/screenshots/09-computer-listing-liked-detail.png" alt="Computer listing with eight likes and an outlined heart next to Save to favorites" width="820">
</p>
<p align="center"><em>The listing has eight likes. The outlined heart means the viewer can still add it to favorites.</em></p>

</details>

<details>
<summary>Creating and managing listings (3 screenshots)</summary>

<p align="center">
  <img src="docs/screenshots/02-create-listing-category-selection.png" alt="Category picker for a new listing" width="820">
</p>
<p align="center"><em>Sellers choose a category to load the appropriate form.</em></p>

<p align="center">
  <img src="docs/screenshots/05-my-listings-management-pagination.png" alt="My listings page with edit and delete controls and page navigation" width="820">
</p>
<p align="center"><em>The first page shows 12 of the seller's 14 listings.</em></p>

<p align="center">
  <img src="docs/screenshots/06-update-car-listing-images.png" alt="Edit form for a car with existing photos and a new photo" width="820">
</p>
<p align="center"><em>The seller updates the price, mileage and photos of an existing car listing.</em></p>

</details>

<details>
<summary>Favorites, profile, feedback and sign-in (4 screenshots)</summary>

<p align="center">
  <img src="docs/screenshots/10-favorites-mixed-categories.png" alt="Five saved listings from different categories in ascending price order" width="820">
</p>
<p align="center"><em>Favorites from different categories appear in a single list, sorted here by price.</em></p>

<p align="center">
  <img src="docs/screenshots/11-profile-contact-visibility.png" alt="Profile form with phone and email visibility settings, region and seller note" width="820">
</p>
<p align="center"><em>Sellers choose which contact fields to display on their listings.</em></p>

<p align="center">
  <img src="docs/screenshots/12-contact-support-form.png" alt="Contact form with a suggestion for improving the marketplace" width="820">
</p>
<p align="center"><em>Users can submit feedback through the contact form.</em></p>

<p align="center">
  <img src="docs/screenshots/13-auth-required-state.png" alt="Sign-in prompt with a Google button on a protected page" width="820">
</p>
<p align="center"><em>Guests are prompted to sign in before accessing a protected page.</em></p>

</details>

## Project structure

```text
marketbase/
  MarketBase.sln           .NET solution
  MarketBase.Api/          ASP.NET Core Web API
  MarketBase.Web/          React and Vite application
  docs/
    architecture.md        Architecture notes
    screenshots/           Marketplace screenshots
```

## Local setup

The API and web app run locally. You need your own MongoDB database and Firebase project. There is no hosted demo.

- **.NET 8 SDK** for the `net8.0` API. [.NET 8 has reached end of support](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core). Use this version for local review only.
- **Node.js 22.14 and npm 10.9** work with the committed lockfile. The Node.js range for Vite 7.2.6 is `^20.19.0 || >=22.12.0`.
- **MongoDB** locally or on Atlas, plus `mongosh` for initialization. Use a development database with permission to read and write documents and create indexes.

### 1. Set up Firebase

1. Register a web app in a dedicated Firebase development project. Enable [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin) in Authentication and make sure `localhost` is listed under **Settings → Authorized domains**.
2. Create the default [Cloud Storage bucket](https://firebase.google.com/docs/storage/web/start). Firebase requires the Blaze plan for Storage, so review billing before enabling it. Copy the exact bucket name without `gs://`.
3. Configure [Storage Rules](https://firebase.google.com/docs/storage/security/rules-conditions) for `listings/{categoryKey}/{kind}/{uid}/{filename}`, where `kind` is `main` or `additional`. Restrict uploads and download URL retrieval to the signed-in user whose UID matches the path. Limit uploads to images up to 1 MiB each. Deny other client writes.
4. Save a private JSON key for a dedicated development service account as `MarketBase.Api/firebase-adminsdk.json`. Grant the account [permission to delete objects](https://cloud.google.com/storage/docs/access-control/iam-permissions) (`storage.objects.delete`) in that bucket for image cleanup.

**Even public searches can fail without the key.** [`Program.cs`](MarketBase.Api/Program.cs) loads the file from the working directory when creating the storage client. Listing requests need that client because `ListingsService` depends on the image cleanup service.

### 2. Configure the API and web app

In PowerShell, copy the [API template](MarketBase.Api/appsettings.example.json) and [web template](MarketBase.Web/.env.example) from the repository root. Skip either command if the destination file already exists.

```powershell
Copy-Item .\MarketBase.Api\appsettings.example.json .\MarketBase.Api\appsettings.json
Copy-Item .\MarketBase.Web\.env.example .\MarketBase.Web\.env.local
```

**API** · Replace the placeholders in `MarketBase.Api/appsettings.json`.

- `MongoSettings:ConnectionString` — use your Atlas URI or a local URI such as `mongodb://127.0.0.1:27017`.
- `MongoSettings:DatabaseName` — use `marketbase_dev` for the example below.
- `Firebase:ProjectId` — enter the project ID the API will use to validate ID tokens.
- `Firebase:StorageBucket` — enter the bucket name from step 1.

**Web app** · In `MarketBase.Web/.env.local`, keep `VITE_API_BASE_URL=https://localhost:7178` for the HTTPS profile below. The client already includes `/api` in its request paths.

Map the [Firebase web app configuration](https://firebase.google.com/docs/web/learn-more) from the same project to these variables.

- `apiKey` → `VITE_FIREBASE_API_KEY`
- `authDomain` → `VITE_FIREBASE_AUTH_DOMAIN`
- `projectId` → `VITE_FIREBASE_PROJECT_ID`
- `storageBucket` → `VITE_FIREBASE_STORAGE_BUCKET`
- `messagingSenderId` → `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `appId` → `VITE_FIREBASE_APP_ID`
- `measurementId` → `VITE_FIREBASE_MEASUREMENT_ID` (leave empty if absent)

Keep `appsettings.json`, `.env.local` and `firebase-adminsdk.json` out of Git. [Vite exposes `VITE_*` values to the browser](https://vite.dev/guide/env-and-mode). Never put a service account key or database credentials there.

### 3. Initialize MongoDB

Keep the collection names in the API template. You must supply the `categories` documents and create a [unique compound index](https://www.mongodb.com/docs/manual/core/index-unique/) on `favorites` to prevent duplicate saves. MongoDB creates `users`, `listings` and `contactMessages` on first write.

**New database.** Run `mongosh` locally or connect it to your development cluster, then paste this block. It skips databases that already have collections. The six keys match the [React configurations](MarketBase.Web/src/config/categories) and [API handlers](MarketBase.Api/Handlers/Listings). The Hebrew labels and descriptions are sample data.

```javascript
const market = db.getSiblingDB("marketbase_dev")
if (market.getCollectionNames().length > 0) {
  print("Database already contains collections. No changes made.")
} else {
  const categories = [
    ["books", "ספרים", "ספרי קריאה ולימוד"],
    ["cars", "רכבים", "רכבים פרטיים ומשפחתיים"],
    ["computers", "מחשבים", "מחשבים ניידים ונייחים"],
    ["electronics", "מוצרי חשמל", "מכשירי חשמל לבית"],
    ["furniture", "רהיטים", "ריהוט לבית ולמשרד"],
    ["phones", "טלפונים", "טלפונים ניידים"]
  ]
  market.categories.insertMany(
    categories.map(([categoryKey, displayName, description]) => ({
      _id: new ObjectId(),
      categoryKey,
      displayName,
      description,
      imageUrl: `/images/categories/${categoryKey}.svg`
    }))
  )
  market.favorites.createIndex({ userId: 1, listingId: 1 }, { unique: true })
}
```

**Existing database.** Select the database configured in `MongoSettings:DatabaseName`. Check for one category document per key and preserve each `_id` because listings reference it. Inspect `db.favorites.getIndexes()` and resolve any duplicate `(userId, listingId)` pairs before adding a missing unique index.

### 4. Start both applications

Open two PowerShell terminals at the repository root. On Windows, if the local HTTPS certificate is untrusted, run [`dotnet dev-certs https --trust`](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-dev-certs) first.

**Terminal 1 · API**

```powershell
Set-Location .\MarketBase.Api
dotnet restore
dotnet run --launch-profile https --no-restore
```

The [HTTPS profile](MarketBase.Api/Properties/launchSettings.json) runs in Development on `https://localhost:7178` and `http://localhost:5274`. Open Swagger at `https://localhost:7178/swagger`.

**Terminal 2 · Web app**

```powershell
Set-Location .\MarketBase.Web
npm ci
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`). Restart Vite after changing `.env.local`.

For separate builds, run `dotnet build -c Release` in `MarketBase.Api` and `npm run build` in `MarketBase.Web` after installing dependencies.

## Manual checks

This repository contains no automated test suite. Use test accounts and sample photos. Listing details can expose seller information and image URLs to visitors.

1. Open `https://localhost:7178/api/categories` and verify that it returns six categories. Confirm that the home page displays all six icons.
2. Select a category while signed out. A new database should show an empty result set without an error.
3. Sign in with Google and set a region in your profile. Create a listing for a computer with 512 GB of storage and add a main photo. Filter by that capacity and open the listing.
4. Sign in with a second account, save the listing and check that it stays in Favorites after a reload. Remove it from Favorites. Sellers cannot save their own listings.
5. Return to the seller account, change the price in **My Listings**, then delete the test listing.

## Project scope

MarketBase helps buyers find items and contact sellers. Transactions take place outside the app. There is no payment processing, in-app chat or admin dashboard.

## Contributors

- Lior Magrizo
- Itay Sberro

## License

This repository is shared publicly for portfolio and code review purposes only.
No license is granted for reuse, redistribution, or commercial use without permission from the authors.
