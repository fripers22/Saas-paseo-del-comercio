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

import React, { useState, useRef } from 'react';
// CSS importado en _app.jsx

export function ProductGallery({ images = [], productName = 'Producto', category = '' }) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  
  // Estados para el zoom
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const [isZoomEnabled, setIsZoomEnabled] = useState(true);
  const imageRef = useRef(null);
  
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
    setIsZoomed(false);
    setSelectedImageIndex((prev) => 
      prev === 0 ? validImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setIsZoomed(false);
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

  // Funciones para el zoom
  const handleMouseMove = (e) => {
    if (!isZoomed || !imageRef.current) return;
    
    const { left, top, width, height } = imageRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - left) / width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - top) / height) * 100));
    
    setZoomPosition({ x, y });
  };

  const handleMouseEnter = () => {
    if (isZoomEnabled) {
      setIsZoomed(true);
    }
  };

  const handleMouseLeave = () => {
    setIsZoomed(false);
  };

  const handleImageClick = () => {
    if (!isZoomEnabled) return;
    setIsZoomed(!isZoomed);
  };

  return (
    <div className="product-gallery product-gallery-desktop-spacing">
      {/* Contenedor principal de imagen con zoom */}
      <div 
        className="product-gallery-main product-gallery-main-desktop-style"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
        onClick={handleImageClick}
        style={{
          position: 'relative',
          overflow: isZoomed ? 'hidden' : 'hidden',
          cursor: isZoomEnabled ? (isZoomed ? 'zoom-out' : 'zoom-in') : 'default'
        }}
      >
        {/* Imagen principal */}
        <img 
          ref={imageRef}
          src={currentImage} 
          alt={`${productName} - Imagen ${selectedImageIndex + 1}`}
          className="product-gallery-image product-gallery-image-desktop-rounded"
          style={{
            transform: isZoomed ? 'scale(1.8)' : 'scale(1)',
            transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
            transition: isZoomed ? 'transform 0.1s ease-out' : 'transform 0.3s ease',
            width: '100%',
            height: '100%',
            objectFit: isZoomed ? 'cover' : 'contain'
          }}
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
        
        {/* Indicador de zoom */}
        {isZoomEnabled && (
          <div style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            opacity: isZoomed ? 0 : 1,
            transition: 'opacity 0.3s ease',
            zIndex: 5,
            pointerEvents: 'none'
          }}>
            <span>🔍</span>
            <span>{isZoomed ? 'Haz clic o aleja el mouse para salir' : 'Pasa el mouse para zoom'}</span>
          </div>
        )}
        
        {/* Botones de navegación (solo si hay múltiples imágenes) - Ocultos en móviles */}
        {hasMultipleImages && (
          <>
            <button 
              className="product-gallery-nav product-gallery-nav--prev product-gallery-nav--desktop-only"
              onClick={handlePrevImage}
              aria-label="Imagen anterior"
              style={{ zIndex: 10 }}
            >
              ‹
            </button>
            <button 
              className="product-gallery-nav product-gallery-nav--next product-gallery-nav--desktop-only"
              onClick={handleNextImage}
              aria-label="Imagen siguiente"
              style={{ zIndex: 10 }}
            >
              ›
            </button>
          </>
        )}

        {/* Indicador de posición */}
        {hasMultipleImages && (
          <div className="product-gallery-indicator" style={{ zIndex: 10 }}>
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
              onClick={() => {
                setSelectedImageIndex(index);
                setIsZoomed(false);
              }}
              aria-label={`Ver imagen ${index + 1}`}
            >
              <img src={image} alt={`${productName} thumbnail ${index + 1}`} />
            </button>
          ))}
        </div>
      )}

      {/* Toggle para activar/desactivar zoom (opcional) */}
      <div style={{
        marginTop: '10px',
        textAlign: 'center'
      }}>
        <button
          onClick={() => setIsZoomEnabled(!isZoomEnabled)}
          style={{
            padding: '6px 12px',
            fontSize: '12px',
            backgroundColor: isZoomEnabled ? '#10b981' : '#6b7280',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {isZoomEnabled ? '✅ Zoom activado' : '⭕ Zoom desactivado'}
        </button>
      </div>
    </div>
  );
}

export default ProductGallery;