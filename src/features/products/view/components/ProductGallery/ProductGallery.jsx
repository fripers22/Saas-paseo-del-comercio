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

export function ProductGallery({ images = [], productName = 'Producto', category = '' }) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  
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

  // Manejo de gestos táctiles (swipe)
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    
    if (isLeftSwipe && hasMultipleImages) {
      handleNextImage();
    }
    if (isRightSwipe && hasMultipleImages) {
      handlePrevImage();
    }
    
    // Reset
    setTouchStart(0);
    setTouchEnd(0);
  };

  return (
    <div className="product-gallery product-gallery-desktop-spacing">
      {/* Imagen principal */}
      <div 
        className="product-gallery-main product-gallery-main-desktop-style"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <img 
          src={currentImage} 
          alt={`${productName} - Imagen ${selectedImageIndex + 1}`}
          className="product-gallery-image product-gallery-image-desktop-rounded"
        />
        
        {/* Etiqueta de categoría en la esquina superior derecha */}
        {category && (
          <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            fontSize: '13px',
            fontWeight: 700,
            color: '#1f1f1f',
            backgroundColor: '#f3f4f6',
            padding: '6px 12px',
            borderRadius: '6px',
            border: '1.5px solid #e5e7eb',
            zIndex: 10
          }}>
            {category}
          </div>
        )}
        
        {/* Botones de navegación (solo si hay múltiples imágenes) - Ocultos en móviles */}
        {hasMultipleImages && (
          <>
            <button 
              className="product-gallery-nav product-gallery-nav--prev product-gallery-nav--desktop-only"
              onClick={handlePrevImage}
              aria-label="Imagen anterior"
            >
              ‹
            </button>
            <button 
              className="product-gallery-nav product-gallery-nav--next product-gallery-nav--desktop-only"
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
