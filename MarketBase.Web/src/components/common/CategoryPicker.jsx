import React from "react";
import LoadingState from "./LoadingState";
import StatusMessage from "./StatusMessage";
import "./CategoryPicker.css";

/*
 * This component displays a grid of category cards for user selection.
 * It manages the display of loading indicators, error messages, and empty states.
 */
const CategoryPicker = ({ categories, loading, error, onSelect, title, subtitle, }) => {

  // Returns early if the component is loading.
  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="page-card" dir="rtl">
          <LoadingState message="טוען קטגוריות..." />
        </div>
      </div>
    );
  }

  // Returns early if there is an error.
  if (error) {
    return (
      <div className="page-wrapper">
        <div className="page-card" dir="rtl">
          <StatusMessage variant="error">שגיאה: {error}</StatusMessage>
        </div>
      </div>
    );
  }

  // Returns early if no data was received.
  if (!categories || categories.length === 0) {
    return (
      <div className="page-wrapper">
        <div className="page-card" dir="rtl">
          <p className="section-desc">לא נמצאו קטגוריות.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="page-card" dir="rtl">
        {title && <h1 className="page-title">{title}</h1>}
        {subtitle && <p className="page-subtitle">{subtitle}</p>}

        <section className="category-grid">
          {categories.map((cat) => {
            const displayName = cat.displayName ?? cat.categoryKey;
            const descriptionText = cat.description ?? "";
            const imageUrl = cat.imageUrl;

            // Renders the individual category card with image fallback logic.
            return (
              <button
                key={cat.id || cat._id}
                type="button"
                className="category-card"
                onClick={() => onSelect(cat)}
              >
                <div className="category-icon">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={displayName}
                      className="category-image"
                    />
                  ) : (
                    <span className="category-title">
                      {displayName.charAt(0)}
                    </span>
                  )}
                </div>
                <h2 className="category-title">{displayName}</h2>
                <p className="category-subtitle">{descriptionText}</p>
              </button>
            );
          })}
        </section>
      </div>
    </div>
  );
};

export default CategoryPicker;
