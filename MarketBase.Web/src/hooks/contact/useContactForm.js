import { useState, useMemo } from "react";
import { sendContactMessage } from "../../services/contactService";
import { CONTACT_TOPICS } from "../../config/contactTopics";

/*
 * This hook manages the contact form logic including state, validation, and submission.
 * It handles form state, input changes, and the submission process including error handling.
 */
const useContactForm = () => {
  const [formData, setFormData] = useState({
    topic: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /*
   * This function updates a specific field in the form state.
   * If there were previous messages, it clears them when the user starts typing.
   */
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (error) {
      setError("");
    }

    if (success) {
      setSuccess("");
    }
  };

  // This variable determines the message placeholder text dynamically based on the selected topic.
  const currentPlaceholder =
    CONTACT_TOPICS[formData.topic]?.placeholder || "בחר/י נושא ואז פרט/י את תוכן הפנייה...";

  // This variable determines the subject placeholder text dynamically based on the selected topic.
  const currentSubjectPlaceholder =
    CONTACT_TOPICS[formData.topic]?.subjectPlaceholder || "בחר/י נושא ואז כתוב/י כותרת קצרה...";

  // This function handles the form submission including validation and API request.
  const handleSubmit = async (event) => {
    event.preventDefault();
    const { topic, subject, message } = formData;

    // Basic validation to ensure all fields are filled.
    if (!topic || !subject.trim() || !message.trim()) {
      setError("יש לבחור נושא, למלא כותרת והודעה.");
      setSuccess("");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSuccess("");

    try {
      // Attempt to send the message data to the server.
      await sendContactMessage({ topic, subject, message });

      // If successful show a success message to the user.
      setSuccess("ההודעה נשלחה בהצלחה.");

      // Clear the form fields so the user can send another message if needed.
      setFormData({ topic: "", subject: "", message: "" });
    } catch (err) {
      // If the API call fails capture the error and display a relevant message.
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  /*
   * This derived status keeps backward compatibility with existing UI code
   * while still exposing a consistent "error/success/isSubmitting" API.
   */
  const status = useMemo(() => {
    if (error) {
      return { isSubmitting, type: "error", msg: error };
    }

    if (success) {
      return { isSubmitting, type: "success", msg: success };
    }

    return { isSubmitting, type: "", msg: "" };
  }, [error, success, isSubmitting]);

  // Returns the form state, handlers, and dynamic configuration based on the selected topic.
  return {
    formData,
    handleChange,
    handleSubmit,
    topicConfig: CONTACT_TOPICS,
    currentPlaceholder,
    currentSubjectPlaceholder,
    isSubmitting,
    error,
    success,
    status,
  };
};

export default useContactForm;
