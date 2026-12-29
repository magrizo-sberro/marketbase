import React from "react";
import { useAuth } from "../../context/AuthProvider";
import LoadingState from "./LoadingState";

/*
 * This component protects children components by ensuring the user is authenticated.
 * It renders a locked screen UI if the user is not logged in.
 */
const AuthGuard = ({ children }) => {
  const { currentUser, loading } = useAuth();

  // This block renders the loading state while checking authentication status.
  if (loading) {
    return (
      <div className="auth-layout">
        <div className="auth-card">
          <LoadingState message="בודק הרשאות..." />
        </div>
      </div>
    );
  }

  // This block renders the access denied view for unauthenticated users.
  if (!currentUser) {
    return (
      <div className="auth-layout">
        <div className="auth-card">
          <div className="auth-icon">🔒</div>

          <h2 className="auth-title">הגישה לחברים בלבד</h2>

          <p className="auth-subtitle">
            כדי לצפות בתוכן זה או לבצע פעולות באזור האישי,
            <br />
            עליך להתחבר למערכת דרך התפריט העליון.
          </p>
        </div>
      </div>
    );
  }

  // This block renders the protected content when the user is authenticated.
  return children;
};

export default AuthGuard;
