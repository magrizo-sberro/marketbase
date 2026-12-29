import React from "react";
import { Routes, Route, Outlet } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import CreateListingPage from "./pages/CreateListingPage";
import ContactPage from "./pages/ContactPage";
import ProfilePage from "./pages/ProfilePage";
import FavoritesPage from "./pages/FavoritesPage";
import ListingDetailsPage from "./pages/ListingDetailsPage";
import MyListingsPage from "./pages/MyListingsPage";
import UpdateListingPage from "./pages/UpdateListingPage";
import AuthGuard from "./components/common/AuthGuard";

/*
 * This component defines the application's route map.
 * Public routes are available to all users, while protected routes require authentication.
 */
const App = () => {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/listing/:id" element={<ListingDetailsPage />} />

        {/* Protected routes */}
        <Route element={<AuthGuard><Outlet /></AuthGuard>}>
          <Route path="/create-listing" element={<CreateListingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/my-listings" element={<MyListingsPage />} />
          <Route path="/update-listing/:id" element={<UpdateListingPage />} />
        </Route>
      </Routes>
    </>
  );
};

export default App;
