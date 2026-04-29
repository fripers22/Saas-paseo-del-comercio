'use client';

import React, { useCallback, useMemo } from 'react';
import { useDeviceDetection } from '../hooks/useDeviceDetection';
import { useImagePreloader } from '../hooks/useImagePreloader';
import { CALENDAR_GIF_PATH, UI_TEXTS, getImagePathsArray } from '../config/introConfig';
import { useIntroVideoLoader } from '../../viewmodel/hooks/useIntroVideoLoader';
import { getVideoLoadingMessage } from '../../viewmodel/hooks/introVideoLoader.helpers';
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
  const {
    introMode,
    activeVideoProfile,
    videoPlaybackSrc,
    posterSrc,
    isVideoReady,
    videoLoadingProgress,
    markVideoError,
  } =
    useIntroVideoLoader(isMobile);

  const imagePaths = useMemo(() => getImagePathsArray(isMobile), [isMobile]);
  const preloadPaths = useMemo(() => [...imagePaths, CALENDAR_GIF_PATH], [imagePaths]);
  const { imagesLoaded, loadingProgress, error } = useImagePreloader(preloadPaths);
  const hasVideoMode = introMode !== 'images';

  const handleIntroComplete = useCallback(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('coming_from_intro', 'true');
    }
    if (onComplete) {
      onComplete();
    }
  }, [onComplete]);

  const handleVideoError = useCallback((event) => {
    const currentSrc = event?.currentTarget?.currentSrc || event?.currentTarget?.src || '';
    const isBlobPlayback = typeof currentSrc === 'string' && currentSrc.startsWith('blob:');

    // Evita degradaciones en cascada por errores tardíos de decodificación del elemento
    // cuando el tier ya fue descargado y marcado como listo.
    if (isVideoReady && isBlobPlayback) {
      return;
    }

    markVideoError();
  }, [isVideoReady, markVideoError]);

  const isVideoLoading = hasVideoMode && !isVideoReady;
  const isImageLoading = introMode === 'images' && !imagesLoaded;
  const currentProgress = hasVideoMode ? videoLoadingProgress : loadingProgress;

  if (deviceLoading || isVideoLoading || isImageLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <p className={styles.loadingText}>
          {error ? UI_TEXTS.ERROR : hasVideoMode ? getVideoLoadingMessage(activeVideoProfile) : UI_TEXTS.LOADING}
        </p>
        {!error && (
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill} 
              style={{ width: `${currentProgress}%` }}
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

  return (
    <div className={styles.introContainer}>
      {hasVideoMode ? (
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
          <video
            style={{ width: '100%', height: '100%', objectFit: 'cover', backgroundColor: 'var(--color-bg-primary)' }}
            src={videoPlaybackSrc}
            poster={posterSrc}
            autoPlay
            muted
            playsInline
            preload="auto"
            data-ready={isVideoReady ? 'true' : 'false'}
            onEnded={handleIntroComplete}
            onError={handleVideoError}
          />
        </div>
      ) : (
        <ImageIntroductionFallback imagePaths={imagePaths} onComplete={handleIntroComplete} />
      )}
    </div>
  );
}
