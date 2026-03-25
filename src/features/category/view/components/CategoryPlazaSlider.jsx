import React, { useState } from 'react';
import PlazaCard from '../../../home/view/components/PlazaCard';
import styles from './CategoryPlazaSlider.module.css';

/**
 * CategoryPlazaSlider - Carrusel 3D de plazas específico para la página de categorías
 * Aparece después de la paginación de productos
 */
const CategoryPlazaSlider = ({ plazas = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchEndX, setTouchEndX] = useState(null);
  const [touchStartY, setTouchStartY] = useState(null);
  const [touchEndY, setTouchEndY] = useState(null);

  // Calcular el máximo de columnas basado en la fila más larga
  const plazasPerRow = Math.ceil(plazas.length / 2);
  const maxColumns = plazasPerRow;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : maxColumns - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < maxColumns - 1 ? prev + 1 : 0));
  };

  // Navegación con teclado
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Gestos táctiles
  const handleTouchStart = (e) => {
    const { clientX, clientY } = e.targetTouches[0];
    setTouchStartX(clientX);
    setTouchEndX(clientX);
    setTouchStartY(clientY);
    setTouchEndY(clientY);
  };

  const handleTouchMove = (e) => {
    const { clientX, clientY } = e.targetTouches[0];
    setTouchEndX(clientX);
    setTouchEndY(clientY);
  };

  const handleTouchEnd = () => {
    if (
      touchStartX === null ||
      touchEndX === null ||
      touchStartY === null ||
      touchEndY === null
    ) {
      return;
    }

    const deltaX = touchStartX - touchEndX;
    const deltaY = Math.abs(touchStartY - touchEndY);
    const minSwipeDistance = 75;

    // Solo interpretar gesto si fue claramente horizontal
    if (deltaX > minSwipeDistance && Math.abs(deltaX) > deltaY) {
      // Swipe left
      handleNext();
    }

    if (deltaX < -minSwipeDistance && Math.abs(deltaX) > deltaY) {
      // Swipe right
      handlePrev();
    }

    setTouchStartX(null);
    setTouchEndX(null);
    setTouchStartY(null);
    setTouchEndY(null);
  };

  // Dividir plazas en 2 filas
  const row1 = plazas.slice(0, plazasPerRow);
  const row2 = plazas.slice(plazasPerRow);

  // Calcular posición relativa de cada card respecto al centro
  const getCardPosition = (index, currentRowIndex) => {
    let position = index - currentRowIndex;
    const rowLength = index < plazasPerRow ? row1.length : row2.length;
    
    // Ajustar para cards que están fuera del rango visible
    if (position < -2) position += rowLength;
    if (position > 2) position -= rowLength;
    
    return position;
  };

  // Obtener estilo de transformación según posición
  const getCardStyle = (position, rowIndex) => {
    const absPosition = Math.abs(position);
    
    // Escala: más grande en el centro, más pequeño en los extremos
    const scale = position === 0 ? 1.15 : 
                  absPosition === 1 ? 0.88 : 
                  0.68;
    
    // TranslateX ajustado para espaciado más uniforme
    const translateX = position === 0 ? 0 : 
                       absPosition === 1 ? position * 110 : 
                       position * 95;
    
    // RotateY para efecto 3D de rueda
    const rotateY = position * 12;
    
    // TranslateZ para profundidad
    const translateZ = position === 0 ? 40 : 
                       absPosition === 1 ? -25 : 
                       -70;
    
    // TranslateY ajustado: más separación para cards centrales, menos para laterales
    const baseVerticalOffset = position === 0 ? 58 : 
                                absPosition === 1 ? 48 : 
                                42;
    const translateY = rowIndex === 0 ? -baseVerticalOffset : baseVerticalOffset;
    
    // Opacidad
    const opacity = position === 0 ? 1 : 
                    absPosition === 1 ? 0.82 : 
                    0.55;
    
    return {
      transform: `translateX(${translateX}%) translateY(${translateY}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
      opacity,
      zIndex: 10 - absPosition,
    };
  };

  // Renderizar una fila del carrusel
  const renderRow = (rowPlazas, rowIndex, currentRowIndex) => {
    return rowPlazas.map((plaza, index) => {
      const position = getCardPosition(index, currentRowIndex);
      const isVisible = Math.abs(position) <= 2; // Solo mostrar 5 cards por fila
      
      if (!isVisible) return null;
      
      // Key única usando rowIndex + index para evitar duplicados
      const uniqueKey = `${plaza.id}-row${rowIndex}-${index}`;
      
      return (
        <div
          key={uniqueKey}
          className={styles.categoryPlazaCarouselItem}
          style={getCardStyle(position, rowIndex)}
        >
          <PlazaCard
            id={plaza.id}
            onClick={position === 0 ? plaza.onClick : undefined}
            className={position === 0 ? 'plaza-card-active' : ''}
            image={plaza.image}
            name={plaza.name}
            backgroundImage={plaza.backgroundImage}
          />
        </div>
      );
    });
  };

  return (
    <div className={styles.categoryPlazaSliderSection}>
      <h2 className={styles.categoryPlazaSliderTitle}>Explora otros pisos</h2>
      <div 
        className={styles.categoryPlazaCarouselWrapper}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <div className={styles.categoryPlazaCarousel}>
          {/* Fila 1 */}
          {renderRow(row1, 0, currentIndex)}
          
          {/* Fila 2 */}
          {renderRow(row2, 1, currentIndex)}
        </div>

        {/* Botones de navegación */}
        <button
          className={`${styles.categoryCarouselNav} ${styles.categoryCarouselNavPrev}`}
          onClick={handlePrev}
          aria-label="Plaza anterior"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>
        
        <button
          className={`${styles.categoryCarouselNav} ${styles.categoryCarouselNavNext}`}
          onClick={handleNext}
          aria-label="Plaza siguiente"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </button>

        {/* Indicadores - basados en la fila más larga */}
        <div className={styles.categoryCarouselIndicators}>
          {Array.from({ length: Math.max(row1.length, row2.length) }).map((_, index) => (
            <button
              key={index}
              className={`${styles.categoryCarouselIndicator} ${index === currentIndex ? styles.active : ''}`}
              onClick={() => setCurrentIndex(index)}
              aria-label={`Ir a columna ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryPlazaSlider;
