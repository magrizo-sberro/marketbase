import React from "react";
import useAuthLogin from "../hooks/auth/useAuthLogin";
import StatusMessage from "../components/common/StatusMessage";

/*
 * This page serves as the primary entry point for user authentication within the platform.
 * It coordinates between the specialized login hook and the user interface to provide a streamlined Google OAuth experience.
 */
const AuthPage = () => {
  // This hook manages the authentication logic and state for the Google login flow
  const { handleGoogleLogin, loading, error } = useAuthLogin();

  // This return statement renders the authentication layout including the login card and Google button
  return (
    <div className="auth-layout">
      <div className="auth-card" dir="rtl">
        <h2 className="page-title">התחברות ל-MarketBase</h2>

        <p className="page-subtitle">
         לחץ על הכפתור על מנת להתחבר במהירות עם חשבון ה-Google שלך.
        </p>

        {error && (
          <div className="auth-error-container">
            <StatusMessage variant="error">{error}</StatusMessage>
          </div>
        )}

        <button
          type="button"
          className="google-button"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          <img
            src="/images/auth/google-icon.svg"
            alt="Google icon"
            className="google-icon"
          />
          {loading ? "מתחבר..." : "המשך עם Google"}
        </button>
      </div>
    </div>
  );
};

export default AuthPage;
