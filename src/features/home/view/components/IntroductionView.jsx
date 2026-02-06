'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDeviceDetection } from '../hooks/useDeviceDetection';
import { useImagePreloader } from '../hooks/useImagePreloader';
import { 
  IMAGE_SEQUENCE, 
  ANIMATION_CONFIG, 
  UI_TEXTS,
  getImagePathsArray 
} from '../config/introConfig';
import styles from './IntroductionView.module.css';

/**
 * Vista de introducción con 3 perspectivas (dron → intermedia → transeunte)
 * Precarga imágenes y realiza transiciones automáticas con CSS 3D transforms
 * 
 * @param {Object} props
 * @param {Function} props.onComplete - Callback cuando el usuario completa la intro
 */
export default function IntroductionView({ onComplete }) {
  const { isMobile, isLoading: deviceLoading } = useDeviceDetection();
  const imagePaths = useMemo(() => getImagePathsArray(isMobile), [isMobile]);
  const { imagesLoaded, loadingProgress, error } = useImagePreloader(imagePaths);
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showButton, setShowButton] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [animationStarted, setAnimationStarted] = useState(false);

  /**
   * Inicia la animación solo cuando las imágenes están cargadas
   */
  useEffect(() => {
    if (imagesLoaded && !animationStarted) {
      setAnimationStarted(true);
    }
  }, [imagesLoaded, animationStarted]);

  /**
   * Maneja la transición automática entre imágenes
   */
  useEffect(() => {
    if (!animationStarted) return;

    // Si estamos en la última imagen, mostrar botón después de la pausa
    if (currentImageIndex === IMAGE_SEQUENCE.length - 1) {
      const timer = setTimeout(() => {
        setShowButton(true);
      }, ANIMATION_CONFIG.PAUSE_DURATION);
      return () => clearTimeout(timer);
    }

    // Transición automática a la siguiente imagen
    const timer = setTimeout(() => {
      setIsTransitioning(true);
      
      // Cambiar imagen después de que termine el fade-out
      setTimeout(() => {
        setCurrentImageIndex((prev) => prev + 1);
        setIsTransitioning(false);
      }, ANIMATION_CONFIG.FADE_OUT_DURATION);
    }, ANIMATION_CONFIG.PAUSE_DURATION);

    return () => clearTimeout(timer);
  }, [currentImageIndex, animationStarted]);

  /**
   * Maneja el clic en el botón de explorar
   */
  const handleExploreClick = useCallback(() => {
    // Marcar que el usuario viene desde la intro (para mostrar modal de bienvenida)
    if (typeof window !== 'undefined') {
      console.log('🎬 IntroductionView: Clic en INGRESAR, estableciendo coming_from_intro = true');
      sessionStorage.setItem('coming_from_intro', 'true');
      console.log('✓ coming_from_intro establecido:', sessionStorage.getItem('coming_from_intro'));
    }
    if (onComplete) {
      onComplete();
    }
  }, [onComplete]);

  /**
   * Cargar script de debug en desarrollo
   */
  useEffect(() => {
    if (typeof window === 'undefined' || process.env.NODE_ENV !== 'development') return;

    const script = document.createElement('script');
    script.src = '/debug-mobile-intro.js';
    script.async = true;
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  // Mostrar spinner mientras detectamos dispositivo o cargamos imágenes
  if (deviceLoading || !imagesLoaded) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <p className={styles.loadingText}>
          {error ? UI_TEXTS.ERROR : UI_TEXTS.LOADING}
        </p>
        {!error && (
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill} 
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
        )}
        {error && (
          <button 
            className={styles.retryButton}
            onClick={() => window.location.reload()}
          >
            {UI_TEXTS.RETRY}
          </button>
        )}
      </div>
    );
  }

  const currentImage = imagePaths[currentImageIndex];

  return (
    <div className={styles.introContainer}>
      {/* Contenedor de imágenes con perspective 3D */}
      <div className={styles.perspectiveContainer}>
        <div 
          className={`${styles.imageWrapper} ${isTransitioning ? styles.transitioning : ''}`}
        >
          <img
            src={currentImage}
            alt={`Perspectiva ${IMAGE_SEQUENCE[currentImageIndex]}`}
            className={`${styles.introImage} ${currentImageIndex < 2 ? styles.zoomedImage : ''}`}
            loading="eager"
          />
        </div>
      </div>

      {/* Botón de explorar con animación pulse + GIF de fecha */}
      {showButton && (
        <div className={styles.buttonContainer}>
          {/* GIF animado de fecha - Visible en móvil y desktop */}
          <img 
            src="/assets/animations/calendar.gif"
            alt="Fecha animada"
            className={`${styles.calendarGif} ${styles.pulse}`}
          />
          
          <button 
            className={`${styles.exploreButton} ${styles.pulse}`}
            onClick={handleExploreClick}
          >
            {UI_TEXTS.EXPLORE_BUTTON}
          </button>
        </div>
      )}
    </div>
  );
}
