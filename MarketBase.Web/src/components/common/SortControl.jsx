import React from "react";

/*
 * This component provides a dropdown menu for sorting lists.
 * It combines the sort field and direction into a single selection value.
 */
const SortControl = ({ currentSort, currentOrder, onSortChange }) => {
  
  // This function handles the selection change by splitting the value back into sort field and order.
  const handleChange = (event) => {
    const value = event.target.value;
    const [sortBy, sortOrder] = value.split("-");
    onSortChange(sortBy, sortOrder);
  };

  // This value constructs the current value string so the select reflects the correct state.
  const currentValue = `${currentSort}-${currentOrder}`;

  // This block renders the sort dropdown menu.
  return (
    <div className="sort-control-container">
      <label htmlFor="sort-select" className="sort-label">
        מיון לפי:{" "}
      </label>

      <select
        id="sort-select"
        value={currentValue}
        onChange={handleChange}
        className="sort-select"
      >
        <option value="date-desc">תאריך (מהחדש לישן)</option>
        <option value="date-asc">תאריך (מהישן לחדש)</option>
        <option value="price-asc">מחיר (מהזול ליקר)</option>
        <option value="price-desc">מחיר (מהיקר לזול)</option>
      </select>
    </div>
  );
};

export default SortControl;
