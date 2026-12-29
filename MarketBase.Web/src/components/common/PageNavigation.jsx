import React from "react";
import "./PageNavigation.css";

/*
 * This component renders pagination controls including next/prev buttons and page numbers.
 * It handles the logic for displaying a truncated list of pages with ellipsis for large ranges.
 */
const PageNavigation = ({ currentPage, totalPages, onPageChange }) => {

  // Hides the pagination component if there is only one page or no data.
  if (totalPages <= 1) return null;

  // Calculates the sequence of page numbers to display, including ellipsis.
  const getPageNumbers = () => {
    const delta = 2;
    const middleRange = [];
    const rangeWithDots = [];

    // Creates the range of pages immediately surrounding the current page.
    for (
      let pageNumber = Math.max(2, currentPage - delta);
      pageNumber <= Math.min(totalPages - 1, currentPage + delta);
      pageNumber++
    ) {
      middleRange.push(pageNumber);
    }

    // Adds the first page and an ellipsis if the range is far from the start.
    if (currentPage - delta > 2) {
      rangeWithDots.push(1, "...");
    } else {
      rangeWithDots.push(1);
    }

    // Merges the calculated middle range.
    rangeWithDots.push(...middleRange);

    // Adds the last page and an ellipsis if the range is far from the end.
    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push("...", totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const pages = getPageNumbers();

  // Renders the navigation bar with directional buttons and page links.
  return (
    <div className="page-navigation-container">
      <button
        className="page-nav-btn arrow-btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        &lt;
      </button>

      <div className="pages-list">
        {pages.map((page, index) => {
          if (page === "...") {
            return (
              <span key={`dots-${index}`} className="dots">
                ...
              </span>
            );
          }

          // Renders a clickable button for a specific page number.
          return (
            <button
              key={page}
              className={`page-nav-btn number-btn ${page === currentPage ? "active" : ""}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          );
        })}
      </div>

      <button
        className="page-nav-btn arrow-btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        &gt;
      </button>
    </div>
  );
};

export default PageNavigation;
