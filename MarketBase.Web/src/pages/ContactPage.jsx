import React from "react";
import useContactForm from "../hooks/contact/useContactForm";
import ContactForm from "../components/forms/ContactForm";

/*
 * This page provides a dedicated interface for users to submit inquiries or report issues to the platform support team.
 * It coordinates form logic and validation state with a specialized user interface for seamless communication.
 */
const ContactPage = () => {
  // This hook manages the contact form state and handles the submission process for user inquiries.
  const { formData, handleChange, status, handleSubmit, topicConfig, currentPlaceholder, currentSubjectPlaceholder } = useContactForm();

  // This return statement renders the contact page structure including the header and the inquiry form component.
  return (
    <div className="page-wrapper">
      <div className="page-card text-center" dir="rtl">
        <header className="contact-header">
          <h1 className="page-title">צור קשר</h1>
          <p className="page-subtitle">מצאת באג, מודעה בעייתית או יש לך רעיון לשיפור? נשמח לשמוע</p>
        </header>

        <ContactForm
          formData={formData}
          handleChange={handleChange}
          status={status}
          handleSubmit={handleSubmit}
          topicConfig={topicConfig}
          currentPlaceholder={currentPlaceholder}
          currentSubjectPlaceholder={currentSubjectPlaceholder}
        />
      </div>
    </div>
  );
};

export default ContactPage;
