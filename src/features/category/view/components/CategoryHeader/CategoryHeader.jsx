/**
 * Category Header Component
 * 
 * Displays the category title with icon and optional back navigation button.
 * Features a full-width hero image background with centered title and icon.
 * 
 * @param {Object} props - Component props
 * @param {string} props.categoryName - Name of the category to display
 * @param {string} props.categoryIcon - Emoji icon for the category
 * @param {string} props.backgroundImage - URL of background image for hero section
 * @param {Function} props.onBack - Optional callback for back button click
 */

// CSS importado en _app.jsx

export function CategoryHeader({ categoryName, categoryIcon, backgroundImage, onBack }) {
  const headerStyle = backgroundImage ? {
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.6)), url(${backgroundImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  } : {};

  // Detectar si categoryIcon es una ruta de imagen
  const isImageIcon = categoryIcon && (categoryIcon.includes('/') || categoryIcon.includes('.'));

  return (
    <header className="category-header" style={headerStyle}>
      {onBack && (
        <button className="category-back-btn" onClick={onBack} aria-label="Volver">
          ← Volver
        </button>
      )}
      <div className="category-header-content">
        {categoryIcon && (
          <div className="category-icon-container">
            {isImageIcon ? (
              <img src={categoryIcon} alt={categoryName} className="category-icon-image" />
            ) : (
              <span className="category-icon">{categoryIcon}</span>
            )}
          </div>
        )}
        <h1 className="category-title">{categoryName}</h1>
      </div>
    </header>
  );
}

export default CategoryHeader;
