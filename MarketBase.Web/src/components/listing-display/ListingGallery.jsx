import React, { useState } from "react";
import "./ListingGallery.css";

/*
 * This component renders an interactive image gallery with a lightbox feature.
 * It displays a main image, thumbnails, and a full-screen view for navigation.
 */
const ListingGallery = ({ mainImage, additionalImages = [], title }) => {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // This value consolidates all valid image URLs into a single array for the gallery.
  const allImages = [mainImage, ...additionalImages].filter(Boolean);
  const otherImages = allImages.slice(1);

  // Prevents rendering if no images are available.
  if (allImages.length === 0) return null;

  // Handles closing the full-screen view.
  const closeLightbox = () => setLightboxIndex(null);

  // Navigates to the next image in the sequence.
  const showNextImage = (event) => {
    event.stopPropagation();
    setLightboxIndex((prev) => (prev + 1) % allImages.length);
  };

  // Navigates to the previous image in the sequence.
  const showPrevImage = (event) => {
    event.stopPropagation();
    setLightboxIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  return (
    <>
      {/* Main display grid */}
      <div className="details-gallery">
        {mainImage && (
          <div
            className="details-main-image-wrapper"
            onClick={() => setLightboxIndex(0)}
          >
            <img src={mainImage} alt={title} className="details-main-image" />
          </div>
        )}

        {/* Secondary thumbnails column for additional images */}
        {otherImages.length > 0 && (
          <div className="details-thumbs-column">
            {otherImages.map((url, index) => (
              <button
                key={url || index}
                className="details-thumb-button"
                onClick={() => setLightboxIndex(index + 1)}
              >
                <img src={url} alt="thumbnail" className="details-thumb-image" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive full screen overlay for browsing images */}
      {lightboxIndex !== null && (
        <div className="details-lightbox" onClick={closeLightbox}>
          <div
            className="details-lightbox-inner"
            onClick={(event) => event.stopPropagation()}
          >
            <button className="details-lightbox-close" onClick={closeLightbox}>
              ✕
            </button>

            {allImages.length > 1 && (
              <>
                <button
                  className="details-lightbox-arrow details-lightbox-arrow-right"
                  onClick={showPrevImage}
                >
                  ❯
                </button>
                <button
                  className="details-lightbox-arrow details-lightbox-arrow-left"
                  onClick={showNextImage}
                >
                  ❮
                </button>
              </>
            )}

            <img
              src={allImages[lightboxIndex]}
              alt="full view"
              className="details-lightbox-image"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ListingGallery;
