import React from "react";
import useProfile from "../hooks/user/useProfile";
import ProfileForm from "../components/forms/ProfileForm";
import LoadingState from "../components/common/LoadingState";
import StatusMessage from "../components/common/StatusMessage";

/*
 * This page allows logged-in users to view and update their public profile information.
 * It interacts with the profile hook to manage form state, validation, and persistence.
 */
const ProfilePage = () => {
  // This hook provides the current user data, form state, and handlers for saving changes.
  const { currentUser, formData, handleChange, status, saveProfile, MAX_TAGLINE_LENGTH } = useProfile();

  // This function determines the main content to render based on authentication and loading states.
  const renderContent = () => {
    // This block returns an informational message when the user is not authenticated.
    if (!currentUser) {
      return <StatusMessage variant="info">יש להתחבר כדי לערוך את הפרופיל.</StatusMessage>;
    }

    // This block renders the loading state while profile data is being fetched.
    if (status.loading) {
      return <LoadingState message="טוען פרטי פרופיל..." />;
    }

    // This return statement renders the form when the user is authenticated and data is ready.
    return (
      <ProfileForm
        formData={formData}
        handleChange={handleChange}
        status={status}
        saveProfile={saveProfile}
        loginEmail={currentUser.email || ""}
        maxTaglineLength={MAX_TAGLINE_LENGTH}
      />
    );
  };

  // This return statement renders the profile page layout with a static header and dynamic content.
  return (
    <div className="page-wrapper">
      <div className="page-card" dir="rtl">
        <header className="profile-header">
          <h1 className="page-title">הפרופיל שלי</h1>
          <p className="page-subtitle">
            כאן תוכל לעדכן את פרטי הקשר, המיקום והעדפות שיופיעו בכל מודעה שלך.
          </p>
        </header>

        {renderContent()}
      </div>
    </div>
  );
};

export default ProfilePage;
