import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider";

/*
 * This hook manages the Google authentication process.
 * It encapsulates the UI state (loading/error) and navigation logic to keep the component clean.
 */
const useAuthLogin = () => {
  const navigate = useNavigate();
  const { loginWithGoogle } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /*
   * This function handles the Google login interaction.
   * It manages the loading state, triggers the authentication process, and redirects the user upon success.
   */
  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);

    try {
      // Attempt to login and wait for the result.
      await loginWithGoogle();

      // If successful, redirect the user to the homepage.
      navigate("/");
    } catch (err) {
      console.error("Google login failed.", err);
      setError("לא הצלחנו להתחבר. נסו שוב בעוד רגע.");
    } finally {
      // Stop the loading indicator to unlock the UI.
      setLoading(false);
    }
  };

  // Returns the login handler function and the current UI status.
  return { handleGoogleLogin, loading, error };
};

export default useAuthLogin;
