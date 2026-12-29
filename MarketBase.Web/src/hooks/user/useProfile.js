import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../context/AuthProvider";
import { getCurrentUser, updateProfile } from "../../services/userService";
import {getInitialVisibility, validateProfileForm, buildProfilePayload, MAX_TAGLINE_LENGTH} from "../../utils/profileUtils";

/*
 * This hook manages the user profile logic.
 * It handles fetching current user data, form state management, validation, and saving updates.
 */
const useProfile = () => {
  const { currentUser } = useAuth();

  // Stores the editable profile fields and their current values.
  const [formData, setFormData] = useState({
    contactPhone: "",
    contactEmail: "",
    region: "",
    tagline: "",
    contactVisibility: "email",
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});


  /*
   * This effect loads the user's profile data when the component mounts or user changes.
   * It maps backend data structures to the local form state.
   */
  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setError("");
      setSuccess("");

      try {
        // Fetch current user details from the API.
        const data = await getCurrentUser();

        // Map API response fields to the local form state.
        setFormData({
          contactPhone: data.contactPhone || "",
          contactEmail: data.contactEmail || "",
          region: data.region || "",
          tagline: data.profileNote || "",
          contactVisibility: getInitialVisibility(data),
        });
      } catch (err) {
        // Surface API error message to the UI without logging.
        setError(err?.message || "");
      } finally {
        // Ensure the loading indicator is removed regardless of success or failure.
        setLoading(false);
      }
    };

    if (currentUser) {
      loadProfile();
      return;
    }

    setLoading(false);
    setError("");
    setSuccess("");
    setFieldErrors({});
  }, [currentUser]);

  /*
   * This function handles input changes.
   * It updates the form state and clears any specific error associated with the modified field.
   */
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }

    if (error) {
      setError("");
    }

    if (success) {
      setSuccess("");
    }
  };

  /*
   * This function validates the form data before submission.
   * Returns true if valid, otherwise sets error state and returns false.
   */
  const validate = () => {
    const loginEmail = currentUser?.email || "";
    const newErrors = validateProfileForm(formData, loginEmail);

    setFieldErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /*
   * This function handles the profile save operation.
   * It performs validation, constructs the payload, and sends the update request.
   */
  const saveProfile = async (e) => {
    if (e) e.preventDefault();

    setError("");
    setSuccess("");

    // Stop execution if client-side validation fails.
    if (!validate()) return;

    setSaving(true);

    try {
      // Prepare the data payload and send the update request.
      const payload = buildProfilePayload(formData);
      await updateProfile(payload);

      // Mark the operation as successful to trigger UI feedback.
      setSuccess("הפרופיל נשמר בהצלחה.");
    } catch (err) {
      // Surface API error message to the UI without fallback strings.
      setError(err?.message || "");
    } finally {
      setSaving(false);
    }
  };

  /*
   * This derived status keeps backward compatibility with existing UI code
   * while still exposing a consistent "error/success/saving/loading" API.
   */
  const status = useMemo(() => {
    if (error) {
      return {
        loading,
        saving,
        type: "error",
        msg: error,
        saveSuccess: false,
        saveError: error,
        errors: fieldErrors,
      };
    }

    if (success) {
      return {
        loading,
        saving,
        type: "success",
        msg: success,
        saveSuccess: true,
        saveError: "",
        errors: fieldErrors,
      };
    }

    return {
      loading,
      saving,
      type: "",
      msg: "",
      saveSuccess: false,
      saveError: "",
      errors: fieldErrors,
    };
  }, [loading, saving, success, error, fieldErrors]);

  // Returns profile data, status flags, and handlers for the UI.
  return {
    currentUser,
    formData,
    handleChange,
    saveProfile,
    MAX_TAGLINE_LENGTH,
    loading,
    saving,
    error,
    success,
    fieldErrors,
    status,
  };
};

export default useProfile;
