import React from 'react';
// CSS importado en _app.jsx

/**
 * PlazaCard - Card cuadrada minimalista para representar una plaza
 * Muestra imagen de fondo representativa de la categoría
 */
const PlazaCard = ({ id, onClick, className = '', image, name, backgroundImage }) => {
  const isClickable = onClick !== undefined;
  
  console.log(`🏪 [PLAZA CARD RENDER] ${name}:`, {
    id,
    image,
    backgroundImage,
    hasImage: !!image,
    hasBackground: !!backgroundImage
  });
  
  if (image) {
    console.log(`  🔗 URL icono completa:`, image);
  }
  if (backgroundImage) {
    console.log(`  🔗 URL fondo completa:`, backgroundImage);
  }
  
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
              onLoad={() => console.log(`✅ [PLAZA CARD IMG LOADED] ${name}: ${image}`)}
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
