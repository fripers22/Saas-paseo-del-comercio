import React from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
// CSS importado en _app.jsx

/**
 * PlazaCard - Card cuadrada minimalista para representar una plaza
 * Muestra imagen de fondo representativa de la categoría
 */
const PlazaCard = ({ id, onClick, className = '', image, name, backgroundImage }) => {
  const { isDark } = useTheme();
  const isClickable = onClick !== undefined;
  
  return (
    <div
      className={`plaza-card ${className}`}
      onClick={isClickable ? onClick : undefined}
      data-plaza-id={id}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : -1}
      onKeyDown={isClickable ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      } : undefined}
      style={{
        cursor: isClickable ? 'pointer' : 'default',
        backgroundColor: isDark 
          ? 'rgba(26, 26, 26, 0.92)'
          : 'rgba(255, 255, 255, 0.85)',
        backgroundImage: backgroundImage 
          ? `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url(${backgroundImage})` 
          : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="plaza-card-content">
        {image && (
          <div className="plaza-card-image-wrapper">
            <img 
              src={image} 
              alt="" 
              className="plaza-card-image"
              loading="lazy"
              onError={(e) => {
                console.error(`❌ [PLAZA CARD IMG ERROR] ${name}:`, {
                  src: e.target.src,
                  error: 'Failed to load'
                });
              }}
            />
          </div>
        )}
        {name && (
          <div className="plaza-card-text">
            <div className="plaza-card-subtitle">Plaza de</div>
            <div className="plaza-card-title">{name}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlazaCard;
