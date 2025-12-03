/**
 * Category Header Component
 * 
 * Displays the category title with icon and optional back navigation button.
 * Renders emoji icon as text to avoid image rendering issues.
 * 
 * @param {Object} props - Component props
 * @param {string} props.categoryName - Name of the category to display
 * @param {string} props.categoryIcon - Emoji icon for the category
 * @param {Function} props.onBack - Optional callback for back button click
 */

import './CategoryHeader.css';

export function CategoryHeader({ categoryName, categoryIcon, onBack }) {
  return (
    <header className="category-header">
      {onBack && (
        <button className="category-back-btn" onClick={onBack} aria-label="Volver">
          ←
        </button>
      )}
      <div className="category-header-content">
        {categoryIcon && (
          <div className="category-icon-container">
            <span className="category-icon">{categoryIcon}</span>
          </div>
        )}
        <h1 className="category-title">{categoryName}</h1>
      </div>
    </header>
  );
}

export default CategoryHeader;
