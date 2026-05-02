/**
 * Modal de galería de imágenes
 */
import React from 'react';
import { buildImageUrl } from '@/shared/utils/imageTransform';

export function ImageGalleryModal({
  showImageModal,
  currentImageGallery,
  currentImageIndex,
  setCurrentImageIndex,
  closeImageModal
}) {
  if (!showImageModal) return null;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % currentImageGallery.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + currentImageGallery.length) % currentImageGallery.length);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10001
      }}
      onClick={closeImageModal}
    >
      {/* Botón cerrar */}
      <button
        onClick={closeImageModal}
        style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          border: 'none',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          color: '#ffffff',
          fontSize: '24px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s',
          zIndex: 10002
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
          e.target.style.transform = 'scale(1.1)';
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
          e.target.style.transform = 'scale(1)';
        }}
      >
        ✕
      </button>

      {/* Contenedor de imagen */}
      <div
        style={{
          maxWidth: '90vw',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Imagen */}
        <img
          src={buildImageUrl(currentImageGallery[currentImageIndex], 'xlarge')}
          alt={`Imagen ${currentImageIndex + 1}`}
          style={{
            maxWidth: '100%',
            maxHeight: '80vh',
            objectFit: 'contain',
            borderRadius: '8px'
          }}
        />

        {/* Controles de navegación */}
        {currentImageGallery.length > 1 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            <button
              onClick={prevImage}
              style={{
                padding: '12px 20px',
                fontSize: '16px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
              }}
            >
              ← Anterior
            </button>

            <span style={{
              color: '#ffffff',
              fontSize: '16px',
              fontWeight: 600
            }}>
              {currentImageIndex + 1} / {currentImageGallery.length}
            </span>

            <button
              onClick={nextImage}
              style={{
                padding: '12px 20px',
                fontSize: '16px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
              }}
            >
              Siguiente →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ImageGalleryModal;
