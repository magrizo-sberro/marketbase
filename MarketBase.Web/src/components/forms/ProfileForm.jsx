import React from "react";
import { REGIONS } from "../../config/regions";
import SubmitButton from "../common/SubmitButton";
import StatusMessage from "../common/StatusMessage";
import { MAX_TAGLINE_LENGTH, getEmailPlaceholder } from "../../utils/profileUtils";
import "./ProfileForm.css";

/*
 * This component renders the user profile management form.
 * It handles contact information, visibility settings, and location preferences.
 */
const ProfileForm = ({ formData, handleChange, status, saveProfile, loginEmail }) => {

  // Determines the email placeholder based on the current contact email or login email.
  const emailPlaceholder = getEmailPlaceholder(formData.contactEmail, loginEmail);

  // Renders the main form structure.
  return (
    <form onSubmit={saveProfile} className="profile-form-container">

      {/* This section handles contact details and visibility configuration. */}
      <div className="section-card">
        <div className="section-header-center">
          <h2 className="section-title">פרטי קשר למודעות שלי</h2>
          <p className="section-description">
            הפרטים האלו ישמשו קונים פוטנציאליים כאשר ילחצו על <strong>“יצירת קשר עם המוכר”</strong>.
          </p>
        </div>

        <div className="fields-grid-2">
          <div className="form-field">
            <label htmlFor="contactPhone" className="form-label">טלפון ליצירת קשר</label>
            <input
              id="contactPhone"
              type="tel"
              dir="ltr"
              className="form-input text-right"
              placeholder="050-1234567"
              value={formData.contactPhone}
              onChange={(event) => handleChange("contactPhone", event.target.value)}
            />
            <span className="form-helper">מספר זה יוצג לקונים רק אם בחרת בטלפון.</span>
            {status.errors.contactPhone && <span className="text-error">{status.errors.contactPhone}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="contactEmail" className="form-label">אימייל שיופיע במודעות</label>
            <input
              id="contactEmail"
              type="email"
              dir="ltr"
              className="form-input text-right"
              placeholder={emailPlaceholder}
              value={formData.contactEmail}
              onChange={(event) => handleChange("contactEmail", event.target.value)}
            />
            <span className="form-helper">
              אם תשאיר ריק, נשתמש בכתובת: <strong>{loginEmail}</strong>
            </span>
            {status.errors.contactEmail && <span className="text-error">{status.errors.contactEmail}</span>}
          </div>
        </div>

        {/* Renders the visibility selection chips. */}
        <div className="visibility-options-container">
          <h2 className="section-title">הגדרת אמצעי קשר</h2>
          <div className="visibility-chips-wrapper">
            <label className={`visibility-chip ${formData.contactVisibility === "email" ? "active" : ""}`}>
              <input
                type="radio"
                checked={formData.contactVisibility === "email"}
                onChange={() => handleChange("contactVisibility", "email")}
              />
              רק אימייל
            </label>
            <label className={`visibility-chip ${formData.contactVisibility === "phone" ? "active" : ""}`}>
              <input
                type="radio"
                checked={formData.contactVisibility === "phone"}
                onChange={() => handleChange("contactVisibility", "phone")}
              />
              רק טלפון
            </label>
            <label className={`visibility-chip ${formData.contactVisibility === "both" ? "active" : ""}`}>
              <input
                type="radio"
                checked={formData.contactVisibility === "both"}
                onChange={() => handleChange("contactVisibility", "both")}
              />
              גם וגם
            </label>
          </div>
          <span className="visibility-helper">
            לפחות אמצעי קשר אחד חייב להיות מוצג בכל מודעה.
          </span>
        </div>
      </div>

      {/* This section captures location and personal tagline preferences. */}
      <div className="section-card">
        <div className="section-header-center">
          <h2 className="section-title">מיקום והעדפות</h2>
          <p className="section-description">המיקום יכול להופיע במודעות שלך ולעזור לקונים לסנן לפי אזור.</p>
        </div>

        <div className="form-field mb-4">
          <label htmlFor="region" className="form-label">אזור מגורים</label>
          <select
            id="region"
            className="form-select"
            value={formData.region}
            onChange={(event) => handleChange("region", event.target.value)}
          >
            <option value="">בחר אזור...</option>
            {REGIONS.map((region) => (
              <option key={region} value={region}>{region}</option>
            ))}
          </select>
        </div>

        <div className="form-field mt-4">
          <label htmlFor="tagline" className="form-label">משפט קצר שיופיע במודעות</label>
          <textarea
            id="tagline"
            className="form-textarea"
            placeholder='לדוגמה: "מענה מהיר בשעות הערב" או "אפשר לשלוח הודעה גם בשבת".'
            maxLength={MAX_TAGLINE_LENGTH}
            value={formData.tagline}
            onChange={(event) => handleChange("tagline", event.target.value)}
          />
          <div className="textarea-footer">
            {status.errors.tagline ? <span className="text-error">{status.errors.tagline}</span> : <span></span>}
            <span className="form-helper">{formData.tagline.length}/{MAX_TAGLINE_LENGTH}</span>
          </div>
        </div>
      </div>

      {/* Renders the form submission buttons. */}
      <div className="form-actions-center">
        <SubmitButton
          isSubmitting={status.saving}
          idleLabel="שמירת פרופיל"
          submittingLabel="שומר..."
          className="btn-primary"
        />
      </div>

      {status.saveSuccess && <StatusMessage variant="success">הפרופיל נשמר בהצלחה.</StatusMessage>}
      {status.saveError && <StatusMessage variant="error">{status.saveError}</StatusMessage>}

    </form>
  );
};

export default ProfileForm;
