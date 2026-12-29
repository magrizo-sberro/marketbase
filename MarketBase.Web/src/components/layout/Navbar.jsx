import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider";
import "./Navbar.css";

/*
 * This component renders the main navigation bar.
 * It handles routing and displays different actions based on the user's authentication state.
 */
const Navbar = () => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  // Handles user logout and redirects to the home page.
  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/");
    }
  };

  // Renders the navbar with logo and dynamic action links.
  return (
    <nav className="navbar">
      <div className="navbar-content">
        {/* Branding section. */}
        <div className="navbar-logo" onClick={() => navigate("/")}>
          MarketBase
        </div>

        {/* Action links section. */}
        <div className="navbar-links">
          {currentUser ? (
            <>
              {/* Logged-in view with RTL optimized layout. */}
              <button
                className="navbar-button"
                onClick={() => navigate("/my-listings")}
              >
                המודעות שלי
              </button>

              <button
                className="navbar-button"
                onClick={() => navigate("/favorites")}
              >
                מודעות שאהבתי
              </button>

              <button
                className="navbar-button"
                onClick={() => navigate("/profile")}
              >
                הפרופיל שלי
              </button>

              <button
                className="navbar-button"
                onClick={() => navigate("/contact")}
              >
                צור קשר
              </button>

              <button
                className="navbar-button"
                onClick={() => navigate("/create-listing")}
              >
                הוסף מודעה
              </button>

              <button className="navbar-button" onClick={handleLogout}>
                התנתקות
              </button>
            </>
          ) : (
            // Guest view login trigger.
            <button className="navbar-button" onClick={() => navigate("/auth")}>
              <span className="navbar-google-icon">G</span>
              <span>התחברות עם Google</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
