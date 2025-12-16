/**
 * Product Gallery Component
 * 
 * Galería de imágenes interactiva para el modal de producto.
 * Permite navegar entre múltiples imágenes con botones o thumbnails.
 * Incluye indicadores visuales y transiciones suaves.
 * 
 * @param {Object} props - Propiedades del componente
 * @param {Array<string>} props.images - Array de URLs de imágenes
 * @param {string} props.productName - Nombre del producto para alt text
 */

import React, { useState } from 'react';
// CSS importado en _app.jsx

export function ProductGallery({ images = [], productName = 'Producto' }) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Si no hay imágenes, mostrar placeholder
  if (!images || images.length === 0) {
    return (
      <div className="product-gallery">
        <div className="product-gallery-main">
          <div className="product-gallery-placeholder">
            <div className="placeholder-icon">📦</div>
            <p>Sin imágenes disponibles</p>
          </div>
        </div>
      </div>
    );
  }

  // Filtrar URLs vacías o null
  const validImages = images.filter(img => img);
  
  if (validImages.length === 0) {
    return (
      <div className="product-gallery">
        <div className="product-gallery-main">
          <div className="product-gallery-placeholder">
            <div className="placeholder-icon">📦</div>
            <p>Sin imágenes disponibles</p>
          </div>
        </div>
      </div>
    );
  }

  const currentImage = validImages[selectedImageIndex];
  const hasMultipleImages = validImages.length > 1;

  const handlePrevImage = () => {
    setSelectedImageIndex((prev) => 
      prev === 0 ? validImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setSelectedImageIndex((prev) => 
      prev === validImages.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div className="product-gallery">
      {/* Imagen principal */}
      <div className="product-gallery-main">
        <img 
          src={currentImage} 
          alt={`${productName} - Imagen ${selectedImageIndex + 1}`}
          className="product-gallery-image"
        />
        
        {/* Botones de navegación (solo si hay múltiples imágenes) */}
        {hasMultipleImages && (
          <>
            <button 
              className="product-gallery-nav product-gallery-nav--prev"
              onClick={handlePrevImage}
              aria-label="Imagen anterior"
            >
              ‹
            </button>
            <button 
              className="product-gallery-nav product-gallery-nav--next"
              onClick={handleNextImage}
              aria-label="Imagen siguiente"
            >
              ›
            </button>
          </>
        )}

        {/* Indicador de posición */}
        {hasMultipleImages && (
          <div className="product-gallery-indicator">
            {selectedImageIndex + 1} / {validImages.length}
          </div>
        )}
      </div>

      {/* Thumbnails (solo si hay múltiples imágenes) */}
      {hasMultipleImages && (
        <div className="product-gallery-thumbnails">
          {validImages.map((image, index) => (
            <button
              key={index}
              className={`product-gallery-thumbnail ${
                index === selectedImageIndex ? 'product-gallery-thumbnail--active' : ''
              }`}
              onClick={() => setSelectedImageIndex(index)}
              aria-label={`Ver imagen ${index + 1}`}
            >
              <img src={image} alt={`${productName} thumbnail ${index + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductGallery;
