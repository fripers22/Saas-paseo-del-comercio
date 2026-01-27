import React, { useState } from 'react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import OptimizedImage from '../../../../../../components/OptimizedImage';
import styles from './ModalGallery.module.css';

/**
 * ModalGallery - Componente de galería de imágenes con navegación
 * 
 * @param {Object} props
 * @param {Array} props.images - Array de objetos de imagen {url_imagen, alt_text, es_principal}
 * @param {string} props.productName - Nombre del producto para alt text
 * @param {boolean} props.isMobile - Indica si está en vista móvil
 * @param {boolean} props.compact - Modo compacto sin thumbnails
 */
export default function ModalGallery({ 
  images = [], 
  productName = 'Producto', 
  isMobile = false,
  compact = false 
}) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [showMobileZoom, setShowMobileZoom] = useState(false);
  const [lastTap, setLastTap] = useState(0);

  // Si no hay imágenes, usar placeholder
  const galleryImages = images.length > 0 
    ? images 
    : [{ url_imagen: '/assets/loading/cargando.gif', alt_text: productName, es_principal: true }];

  const currentImage = galleryImages[currentIndex];
  const hasMultipleImages = galleryImages.length > 1;

  // Mínima distancia de swipe (en px)
  const minSwipeDistance = 50;

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
    setImageError(false);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
    setImageError(false);
  };

  const handleThumbnailClick = (index) => {
    setCurrentIndex(index);
    setImageError(false);
  };

  const handleImageError = () => {
    setImageError(true);
  };

  // Touch handlers para swipe
  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrevious();
    }
  };

  // Funciones para zoom estilo Mercado Libre
  const handleMouseMove = (e) => {
    if (!isZooming || isMobile) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setZoomPosition({ x, y });
  };

  const handleMouseEnter = () => {
    if (!isMobile && !compact) {
      setIsZooming(true);
    }
  };

  const handleMouseLeave = () => {
    setIsZooming(false);
  };

  // Doble tap para zoom en móvil
  const handleDoubleTap = () => {
    if (isMobile) {
      setShowMobileZoom(true);
    }
  };

  const handleImageClick = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    
    if (now - lastTap < DOUBLE_TAP_DELAY) {
      handleDoubleTap();
    }
    setLastTap(now);
  };

  const closeMobileZoom = () => {
    setShowMobileZoom(false);
  };

  return (
    <div className={`${styles.container} ${compact ? styles.compact : ''} ${isDarkMode ? styles.dark : ''}`}>
      {/* Imagen principal */}
      <div 
        className={styles.mainImageWrapper}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {imageError ? (
          <div className={styles.errorPlaceholder}>
            <span className={styles.errorIcon}>🖼️</span>
            <p className={styles.errorText}>Imagen no disponible</p>
          </div>
        ) : (
          <>
            <OptimizedImage
              src={currentImage.url_imagen || currentImage.url || '/placeholder-product.png'}
              alt={currentImage.alt_text || productName}
              width={600}
              height={600}
              className={styles.mainImage}
              onError={handleImageError}
              priority={currentIndex === 0}
              onClick={handleImageClick}
            />
            
            {/* Zoom lens - solo desktop */}
            {isZooming && !isMobile && (
              <div 
                className={styles.zoomLens}
                style={{
                  backgroundImage: `url(${currentImage.url_imagen || currentImage.url})`,
                  backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                  backgroundSize: '250%'
                }}
              />
            )}
          </>
        )}

        {/* Botones de navegación - solo si hay múltiples imágenes */}
        {hasMultipleImages && !compact && (
          <>
            <button
              onClick={handlePrevious}
              className={`${styles.navButton} ${styles.navPrev} ${isDarkMode ? styles.dark : ''}`}
              aria-label="Imagen anterior"
              type="button"
            >
              <IconChevronLeft size={isMobile ? 20 : 24} strokeWidth={2.5} />
            </button>
            
            <button
              onClick={handleNext}
              className={`${styles.navButton} ${styles.navNext} ${isDarkMode ? styles.dark : ''}`}
              aria-label="Imagen siguiente"
              type="button"
            >
              <IconChevronRight size={isMobile ? 20 : 24} strokeWidth={2.5} />
            </button>
          </>
        )}

        {/* Indicadores de paginación */}
        {hasMultipleImages && (
          <div className={styles.indicators}>
            {galleryImages.map((_, index) => (
              <button
                key={index}
                onClick={() => handleThumbnailClick(index)}
                className={`${styles.indicator} ${index === currentIndex ? styles.active : ''} ${isDarkMode ? styles.dark : ''}`}
                aria-label={`Ver imagen ${index + 1}`}
                type="button"
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails - solo en modo full y desktop */}
      {!compact && hasMultipleImages && !isMobile && (
        <div className={styles.thumbnailsWrapper}>
          {galleryImages.map((image, index) => (
            <button
              key={index}
              onClick={() => handleThumbnailClick(index)}
              className={`${styles.thumbnail} ${index === currentIndex ? styles.active : ''} ${isDarkMode ? styles.dark : ''}`}
              type="button"
              aria-label={`Ver imagen ${index + 1}`}
            >
              <img
                src={image.url_imagen}
                alt={`Thumbnail ${index + 1}`}
                className={styles.thumbnailImage}
                onError={(e) => {
                  e.target.src = '/assets/loading/cargando.gif';
                }}
              />
            </button>
          ))}
        </div>
      )}

      {/* Modal de zoom para móvil */}
      {showMobileZoom && isMobile && (
        <div className={styles.mobileZoomOverlay} onClick={closeMobileZoom}>
          <button onClick={closeMobileZoom} className={styles.mobileZoomClose}>
            ✕
          </button>
          <div className={styles.mobileZoomContainer} onClick={(e) => e.stopPropagation()}>
            <img
              src={currentImage.url_imagen || currentImage.url}
              alt={currentImage.alt_text || productName}
              className={styles.mobileZoomImage}
            />
            <p className={styles.mobileZoomHint}>Pellizca para hacer zoom</p>
          </div>
        </div>
      )}
    </div>
  );
}
