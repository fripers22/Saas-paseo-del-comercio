import React, { useState, forwardRef, useImperativeHandle } from "react";
import PlazaCard from "../PlazaCard";
// CSS importado en _app.jsx

/**
 * PlazaGrid - Carrusel 3D tipo rueda para las cards de plazas
 * Efecto de perspectiva donde las cards centrales son más grandes
 * Tamaños completamente controlados por CSS con unidades fluidas
 * Desktop: 5 columnas (±2) | Mobile: 3 columnas (±1)
 */
const PlazaGrid = forwardRef(({ plazas = [], className = "", isOrganization = false, isTransitioning = false, moveDirection = 'down', transitionPhase = 'idle', emptyMessage = "" }, ref) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  // Calcular el máximo de columnas basado en la fila más larga
  const plazasPerRow = Math.ceil(plazas.length / 2);
  const maxColumns = plazasPerRow;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : maxColumns - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < maxColumns - 1 ? prev + 1 : 0));
  };

  // Exponer los métodos al componente padre mediante ref
  useImperativeHandle(ref, () => ({
    handlePrev,
    handleNext,
    resetIndex: () => setCurrentIndex(0),
  }));



  // Navegación con teclado
  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Gestos táctiles
  const handleTouchStart = (e) => {
    e.stopPropagation();
    setTouchStart(e.targetTouches[0].clientX);
    setTouchEnd(e.targetTouches[0].clientX); // Inicializar touchEnd con el mismo valor
  };

  const handleTouchMove = (e) => {
    e.stopPropagation();
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    e.stopPropagation();
    // Threshold de 60px para evitar activar swipe con clicks accidentales
    const SWIPE_THRESHOLD = 60;
    const distance = Math.abs(touchStart - touchEnd);
    
    // Solo procesar si hay movimiento real mayor al threshold
    if (distance < SWIPE_THRESHOLD) {
      return; // No hacer nada si el movimiento es muy pequeño
    }
    
    if (touchStart - touchEnd > SWIPE_THRESHOLD) {
      // Swipe left
      handleNext();
    } else if (touchStart - touchEnd < -SWIPE_THRESHOLD) {
      // Swipe right
      handlePrev();
    }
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
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;

    // Escala y posicionamiento diferenciado por desktop/mobile
    let scale;
    let translateX;
    let translateZ;
    let baseVerticalOffset;
    let opacity;

    if (position === 0) {
      // Centro: siempre igual
      scale = 1.15;
      translateX = 0;
      translateZ = 40;
      baseVerticalOffset = 58;
      opacity = 1;
    } else if (absPosition === 1) {
      // ±1: siempre igual
      scale = 0.88;
      translateX = position * 110;
      translateZ = -25;
      baseVerticalOffset = 48;
      opacity = 1;
    } else if (absPosition === 2) {
      // ±2: más pequeño en desktop, oculto en mobile
      if (isMobile) {
        scale = 0.68;
        translateX = position * 95;
        translateZ = -70;
        baseVerticalOffset = 42;
        opacity = 1;
      } else {
        // Desktop: mostrar cardscon escala reducida
        scale = 0.55;
        translateX = position * 95;
        translateZ = -110;
        baseVerticalOffset = 35;
        opacity = 1;
      }
    } else {
      // Fallback (no debería ocurrir)
      scale = 0.4;
      translateX = position * 90;
      translateZ = -140;
      baseVerticalOffset = 30;
      opacity = 1;
    }

    // RotateY para efecto 3D de rueda (igual en mobile y desktop para consistencia visual)
    const rotationFactor = 12;
    const rotateY = position * rotationFactor;

    // TranslateY ajustado: más separación para cards centrales, menos para laterales
    const translateY =
      rowIndex === 0 ? -baseVerticalOffset : baseVerticalOffset;

    return {
      transform: `translate(-50%, -50%) translateX(${translateX}%) translateY(${translateY}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
      opacity,
      zIndex: 10 - absPosition,
    };
  };

  // Renderizar una fila del carrusel
  const renderRow = (rowPlazas, rowIndex, currentRowIndex) => {
    return rowPlazas.map((plaza, index) => {
      const position = getCardPosition(index, currentRowIndex);
      // Mostrar ±2 (5 columnas) tanto en mobile como en desktop para efecto visual consistente
      const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
      const isVisible = Math.abs(position) <= 2;

      if (!isVisible) return null;

      return (
        <div
          key={plaza.id}
          className="plaza-carousel-item"
          style={getCardStyle(position, rowIndex)}
        >
          <PlazaCard
            id={plaza.id}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              plaza.onClick();
            }}
            onTouchStart={(e) => {
              e.stopPropagation();
            }}
            onTouchEnd={(e) => {
              e.stopPropagation();
            }}
            className={position === 0 ? "plaza-card-active" : ""}
            image={plaza.image}
            name={plaza.name}
            backgroundImage={plaza.backgroundImage}
            isOrganization={isOrganization}
          />
        </div>
      );
    });
  };

  return (
    <div
      className={`plaza-carousel-wrapper ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        animation: typeof window !== 'undefined' && window.innerWidth >= 1024
          ? transitionPhase !== 'idle'
            ? (transitionPhase === 'exit'
              ? (moveDirection === 'down' ? "slideDown 0.3s ease-out" : "slideUpOut 0.3s ease-out")
              : (moveDirection === 'down' ? "slideDownIn 0.3s ease-out" : "slideUp 0.3s ease-out"))
            : "none"
          : "none",
      }}
    >
      <div className="plaza-carousel">
        {plazas.length === 0 && emptyMessage ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              height: "100%",
              minHeight: "200px",
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
            }}
          >
            <div
              style={{
                backgroundColor: "var(--color-bg-primary, #ffffff)",
                border: "1px solid var(--color-border-primary, #e0e0e0)",
                borderRadius: "var(--radius-lg, 8px)",
                padding: "24px 32px",
                textAlign: "center",
                color: "var(--color-text-primary, #1a1a1a)",
                fontSize: "1.1rem",
                fontWeight: 500,
                boxShadow: "var(--shadow-md, 0 4px 6px rgba(0, 0, 0, 0.07))",
                maxWidth: "90%",
              }}
            >
              {emptyMessage}
            </div>
          </div>
        ) : (
          <>
            {/* Fila 1 */}
            {renderRow(row1, 0, currentIndex)}

            {/* Fila 2 */}
            {renderRow(row2, 1, currentIndex)}
          </>
        )}
      </div>

      {/* Botones de navegación - solo si hay elementos */}
      {plazas.length > 0 && (
        <>
          <button
            className="carousel-nav carousel-nav-prev"
            onClick={handlePrev}
            aria-label="Plaza anterior"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            className="carousel-nav carousel-nav-next"
            onClick={handleNext}
            aria-label="Plaza siguiente"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* Indicadores - basados en la fila más larga */}
          <div className="carousel-indicators">
            {Array.from({ length: Math.max(row1.length, row2.length) }).map(
              (_, index) => (
                <button
                  key={index}
                  className={`carousel-indicator ${
                    index === currentIndex ? "active" : ""
                  }`}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Ir a columna ${index + 1}`}
                />
              ),
            )}
          </div>
        </>
      )}
    </div>
  );
});

PlazaGrid.displayName = "PlazaGrid";

export default PlazaGrid;
