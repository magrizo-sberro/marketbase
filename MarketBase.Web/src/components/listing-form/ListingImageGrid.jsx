import React from "react";

/*
 * This component renders a grid of images for the listing form.
 * It takes raw File objects and generates temporary local previews (Blob URLs)
 * so that the parent component doesn't have to manage UI-specific URL strings.
 */
const ListingImageGrid = ({ existingUrls, newFiles, onRemoveExisting, onRemoveNew }) => {
  const handleRemoveExisting = (url) => {
    if (window.confirm("להסיר את התמונה הקיימת?")) {
      onRemoveExisting(url);
    }
  };

  const handleRemoveNew = (index) => {
    onRemoveNew(index);
  };

  return (
    <div className="existing-images-grid">
      {/* Existing server images display and management. */}
      {existingUrls?.map((url, index) => (
        <div key={`exist-${index}`} className="existing-image-preview small">
          <img src={url} alt="Existing" className="preview-thumb" />
          <button type="button" className="btn-remove-image" onClick={() => handleRemoveExisting(url)}>
            ✕
          </button>
          <span className="preview-label existing mini">קיימת</span>
        </div>
      ))}

      {/* Local file previews using temporary browser URLs before upload in order to provide better UX feedback. */}
      {newFiles?.map((file, index) => (
        <div key={`new-${index}`} className="existing-image-preview small">
          <img src={URL.createObjectURL(file)} alt="New" className="preview-thumb" />
          <button type="button" className="btn-remove-image" onClick={() => handleRemoveNew(index)}>
            ✕
          </button>
          <span className="preview-label new mini">חדשה</span>
        </div>
      ))}
    </div>
  );
};

export default ListingImageGrid;
