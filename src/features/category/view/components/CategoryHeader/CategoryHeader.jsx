/**
 * Category Header Component
 * 
 * Displays the category title with icon and optional back navigation button.
 * Features a full-width hero image background with centered title and icon.
 * 
 * @param {Object} props - Component props
 * @param {string} props.categoryName - Name of the category to display
 * @param {string} props.categoryIcon - Emoji icon for the category
 * @param {string|Object} props.backgroundImage - Background image URL or object with variants
 * @param {Function} props.onBack - Optional callback for back button click
 */

import { selectBestImageUrl } from '@/components/OptimizedImage';
// CSS importado en _app.jsx

export function CategoryHeader({ categoryName, categoryIcon, backgroundImage, onBack }) {
  // Hero header usa 'hero' (1920x600 q=98) para máxima calidad en banners de ancho completo
  // Resolución especial para pantallas 4K y Retina con aspect ratio optimizado para headers
  const optimizedBgUrl = selectBestImageUrl(backgroundImage, 'hero');
  
  const headerStyle = optimizedBgUrl ? {
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.6)), url(${optimizedBgUrl})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  } : {};

  // Detectar si categoryIcon es una ruta de imagen
  const isStringIcon = typeof categoryIcon === 'string';
  const isImageIcon = isStringIcon
    ? (categoryIcon.includes('/') || categoryIcon.includes('.'))
    : (categoryIcon && typeof categoryIcon === 'object');
  const iconImageUrl = isImageIcon ? selectBestImageUrl(categoryIcon, 'card') : null;

  const handleBack = () => {
    if (typeof onBack === 'function') {
      onBack();
    } else {
      window.history.back();
    }
  };

  return (
    <header className="category-header" style={headerStyle}>
      <button className="category-back-btn" onClick={handleBack} aria-label="Volver">
        ←
      </button>
      <div className="category-header-content">
        {categoryIcon && (
          <div className="category-icon-container">
            {isImageIcon ? (
              <img
                src={iconImageUrl}
                alt={categoryName}
                className="category-icon-image"
              />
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
