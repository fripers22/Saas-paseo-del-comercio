'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ANIMATION_CONFIG, CALENDAR_GIF_PATH, IMAGE_SEQUENCE, UI_TEXTS } from '../config/introConfig';
import styles from './IntroductionView.module.css';

export default function ImageIntroductionFallback({ imagePaths, onComplete }) {
  const fadeTimerRef = useRef(null);
  const imageElementRef = useRef(null);
  const loadedImagesRef = useRef(new Set());
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showButton, setShowButton] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [animationStarted, setAnimationStarted] = useState(false);
  const [isCurrentImageReady, setIsCurrentImageReady] = useState(false);

  useEffect(() => {
    if (!animationStarted) {
      setAnimationStarted(true);
    }
  }, [animationStarted]);

  useEffect(() => {
    const currentImage = imagePaths[currentImageIndex];
    if (loadedImagesRef.current.has(currentImage)) {
      setIsCurrentImageReady(true);
      return;
    }

    setIsCurrentImageReady(false);

    const imageElement = imageElementRef.current;
    if (
      imageElement &&
      imageElement.complete &&
      imageElement.naturalWidth > 0 &&
      ((imageElement.currentSrc || imageElement.src).includes(currentImage))
    ) {
      loadedImagesRef.current.add(currentImage);
      setIsCurrentImageReady(true);
      return;
    }

    const probeImage = new Image();
    probeImage.onload = () => {
      loadedImagesRef.current.add(currentImage);
      setIsCurrentImageReady(true);
    };
    probeImage.onerror = () => {
      setIsCurrentImageReady(true);
    };
    probeImage.src = currentImage;
  }, [currentImageIndex, imagePaths]);

  useEffect(() => {
    if (!animationStarted || !isCurrentImageReady) return;

    if (currentImageIndex === IMAGE_SEQUENCE.length - 1) {
      const timer = setTimeout(() => {
        setShowButton(true);
      }, ANIMATION_CONFIG.PAUSE_DURATION);
      return () => clearTimeout(timer);
    }

    const holdTimer = setTimeout(() => {
      setIsTransitioning(true);

      fadeTimerRef.current = setTimeout(() => {
        setCurrentImageIndex((prev) => prev + 1);
        setIsTransitioning(false);
      }, ANIMATION_CONFIG.FADE_OUT_DURATION);
    }, ANIMATION_CONFIG.PAUSE_DURATION);

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(fadeTimerRef.current);
    };
  }, [currentImageIndex, animationStarted, isCurrentImageReady]);

  const handleExploreClick = useCallback(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('coming_from_intro', 'true');
    }
    if (onComplete) {
      onComplete();
    }
  }, [onComplete]);

  const currentImage = imagePaths[currentImageIndex];

  const handleImageLoad = useCallback(
    (event) => {
      const loadedSrc = event.currentTarget.currentSrc || event.currentTarget.src;
      loadedImagesRef.current.add(loadedSrc);

      if (loadedSrc.includes(currentImage)) {
        setIsCurrentImageReady(true);
      }
    },
    [currentImage]
  );

  const handleImageError = useCallback(() => {
    // Evita bloqueo indefinido si una imagen falla de forma puntual.
    setIsCurrentImageReady(true);
  }, []);

  return (
    <>
      <div className={styles.perspectiveContainer}>
        <div className={`${styles.imageWrapper} ${isTransitioning ? styles.transitioning : ''}`}>
          <img
            key={currentImage}
            ref={imageElementRef}
            src={currentImage}
            alt={`Perspectiva ${IMAGE_SEQUENCE[currentImageIndex]}`}
            className={`${styles.introImage} ${currentImageIndex < 1 ? styles.zoomedImage : ''}`}
            loading="eager"
            fetchPriority={currentImageIndex === 0 ? 'high' : 'auto'}
            decoding="sync"
            onLoad={handleImageLoad}
            onError={handleImageError}
            style={{ opacity: isCurrentImageReady ? 1 : 0 }}
          />
        </div>
      </div>

      {showButton && isCurrentImageReady && (
        <div className={styles.buttonContainer}>
          <img
            src={CALENDAR_GIF_PATH}
            alt="Fecha animada"
            className={`${styles.calendarGif} ${styles.pulse}`}
          />

          <button className={`${styles.exploreButton} ${styles.pulse}`} onClick={handleExploreClick}>
            {UI_TEXTS.EXPLORE_BUTTON}
          </button>
        </div>
      )}
    </>
  );
}
