import React from "react";
import SubmitButton from "../common/SubmitButton";
import StatusMessage from "../common/StatusMessage";

/*
 * This component renders a standardized contact form for user inquiries.
 * It dynamically handles topic selection, message inputs, and submission status.
 */
const ContactForm = ({ formData, handleChange, status, handleSubmit, topicConfig, 
  currentPlaceholder, currentSubjectPlaceholder }) => {
    
  // This return statement renders the form with dynamic fields and status feedback.
  return (
    <form onSubmit={handleSubmit} className="contact-form-container">
      {/* Topic selection section. */}
      <div className="form-field mb-3">
        <label className="form-label">
          נושא הפנייה <span className="required-star">*</span>
        </label>
        <select
          className="form-select"
          value={formData.topic}
          required
          onChange={(event) => handleChange("topic", event.target.value)}
        >
          <option value="">בחר נושא</option>
          {Object.entries(topicConfig).map(([key, config]) => (
            <option key={key} value={key}>
              {config.label}
            </option>
          ))}
        </select>
      </div>

      {/* Message subject field. */}
      <div className="form-field mb-3">
        <label className="form-label">
          כותרת <span className="required-star">*</span>
        </label>
        <input
          type="text"
          className="form-input"
          value={formData.subject}
          onChange={(event) => handleChange("subject", event.target.value)}
          placeholder={currentSubjectPlaceholder}
          required
        />
      </div>

      {/* Message content area. */}
      <div className="form-field mb-3">
        <label className="form-label">
          הודעה <span className="required-star">*</span>
        </label>
        <textarea
          className="form-textarea"
          value={formData.message}
          onChange={(event) => handleChange("message", event.target.value)}
          placeholder={currentPlaceholder}
          required
        />
      </div>

      {/* Dynamic status feedback. */}
      {status.msg && (
        <div className="mb-3">
          <StatusMessage variant={status.type}>{status.msg}</StatusMessage>
        </div>
      )}

      {/* Form submission actions. */}
      <div className="action-bar-bottom">
        <SubmitButton
          isSubmitting={status.isSubmitting}
          idleLabel="שלח פנייה"
          submittingLabel="שולח..."
          className="btn-submit-width"
        />
      </div>
    </form>
  );
};

export default ContactForm;
