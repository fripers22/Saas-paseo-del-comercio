'use client';

import React, { useCallback, useMemo } from 'react';
import { useDeviceDetection } from '../hooks/useDeviceDetection';
import { useImagePreloader } from '../hooks/useImagePreloader';
import { CALENDAR_GIF_PATH, UI_TEXTS, getImagePathsArray } from '../config/introConfig';
import { useIntroVideoLoader } from '../../viewmodel/hooks/useIntroVideoLoader';
import { getVideoLoadingMessage } from '../../viewmodel/hooks/introVideoLoader.helpers';
import { usePlazoletas } from '../../../../shared/context/PlazoletasContext';
import ImageIntroductionFallback from './ImageIntroductionFallback';
import styles from './IntroductionView.module.css';

/**
 * Vista de introducción con 2 perspectivas (dron → transeunte)
 * Precarga imágenes y realiza transiciones automáticas con CSS 3D transforms
 * 
 * @param {Object} props
 * @param {Function} props.onComplete - Callback cuando el usuario completa la intro
 */
export default function IntroductionView({ onComplete }) {
  const { isMobile, isLoading: deviceLoading } = useDeviceDetection();
  const { plazoletas } = usePlazoletas(); // Obtener plazoletas para precarga
  
  const {
    introMode,
    activeVideoProfile,
    videoPlaybackSrc,
    posterSrc,
    isVideoReady,
    videoLoadingProgress,
    markVideoReady,
    markVideoError,
  } =
    useIntroVideoLoader(isMobile);

  const imagePaths = useMemo(() => getImagePathsArray(isMobile), [isMobile]);
  
  // Incluir fondo del home en precarga para que esté listo al terminar intro
  const homeBackgroundPath = isMobile 
    ? '/assets/ImagesBackgroundHome/interior-mobile.avif?v=1'
    : '/assets/ImagesBackgroundHome/interior-desktop.avif?v=1';
  
  // Incluir primeras plazoletas (Desktop: 10 | Mobile: 6)
  const plazaImages = useMemo(() => {
    if (!plazoletas?.length) return [];
    const initialCount = isMobile ? 6 : 10;
    return plazoletas
      .slice(0, initialCount)
      .map(p => p.url_imagen)
      .filter(Boolean);
  }, [plazoletas, isMobile]);
  
  const preloadPaths = useMemo(() => [
    ...imagePaths, 
    CALENDAR_GIF_PATH,
    homeBackgroundPath,
    ...plazaImages
  ], [imagePaths, homeBackgroundPath, plazaImages]);
  
  const { imagesLoaded, loadingProgress } = useImagePreloader(preloadPaths);
  const hasVideoMode = introMode !== 'images';

  const handleIntroComplete = useCallback(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('coming_from_intro', 'true');
    }
    if (onComplete) {
      onComplete();
    }
  }, [onComplete]);

  const handleVideoError = useCallback(() => {
    markVideoError();
  }, [markVideoError]);

  const isVideoLoading = hasVideoMode && !isVideoReady;
  const isImageLoading = introMode === 'images' && !imagesLoaded;
  const currentProgress = hasVideoMode ? videoLoadingProgress : loadingProgress;
  const loadingLabel = hasVideoMode ? getVideoLoadingMessage(activeVideoProfile) : UI_TEXTS.LOADING;

  if (deviceLoading || (!hasVideoMode && isImageLoading)) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <p className={styles.loadingText}>
          {loadingLabel}
        </p>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${currentProgress}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.introContainer}>
      {hasVideoMode ? (
        <div className={styles.mediaStage}>
          <video
            className={isVideoReady ? styles.mediaVisible : styles.mediaHidden}
            src={videoPlaybackSrc}
            poster={posterSrc}
            autoPlay
            muted
            playsInline
            preload="auto"
            data-ready={isVideoReady ? 'true' : 'false'}
            onLoadedData={markVideoReady}
            onCanPlay={markVideoReady}
            onEnded={handleIntroComplete}
            onError={handleVideoError}
          />
          {isVideoLoading && (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner} />
              <p className={styles.loadingText}>{loadingLabel}</p>
              <div className={styles.progressBar}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${currentProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <ImageIntroductionFallback imagePaths={imagePaths} onComplete={handleIntroComplete} />
      )}
    </div>
  );
}
