/**
 * Hook para precargar imágenes de plazoletas de forma inteligente
 * 
 * Características:
 * - Precarga inicial adaptativa (10 cards desktop / 6 cards mobile)
 * - Evita duplicados con Set
 * - Soporte para AbortSignal (cancelación de requests)
 * - Tracking de estado de carga
 * 
 * @param {Array} plazas - Array de plazoletas con url_imagen
 * @param {boolean} isMobile - Si es dispositivo móvil
 * @returns {Object} { preloadImages, loadedImages }
 */

import { useState, useEffect, useCallback, useRef } from 'react';

export const usePlazaImagePreloader = (plazas, isMobile) => {
  const [loadedImages, setLoadedImages] = useState(new Set());
  const isInitialLoadDone = useRef(false);

  const preloadImages = useCallback((urls, signal) => {
    if (!urls?.length) return Promise.resolve([]);

    return Promise.allSettled(
      urls.map(url => 
        new Promise((resolve, reject) => {
          // Skip si ya está cargada
          if (loadedImages.has(url)) {
            return resolve(url);
          }
          
          const img = new Image();
          
          img.onload = () => {
            setLoadedImages(prev => new Set([...prev, url]));
            resolve(url);
          };
          
          img.onerror = (error) => {
            console.warn(`[usePlazaImagePreloader] Error cargando: ${url}`, error);
            reject(error);
          };
          
          // Soporte para cancelación
          if (signal) {
            signal.addEventListener('abort', () => {
              img.src = ''; // Detener carga
              reject(new Error('aborted'));
            });
          }
          
          img.src = url;
        })
      )
    );
  }, [loadedImages]);

  // Precarga inicial: Desktop 10 cards (5 cols × 2) | Mobile 6 cards (3 cols × 2)
  useEffect(() => {
    if (!plazas?.length || isInitialLoadDone.current) return;
    
    const initialCount = isMobile ? 6 : 10;
    const initialUrls = plazas
      .slice(0, initialCount)
      .map(p => p.url_imagen)
      .filter(Boolean);
    
    if (initialUrls.length > 0) {
      preloadImages(initialUrls);
      isInitialLoadDone.current = true;
    }
  }, [plazas, isMobile, preloadImages]);

  return { preloadImages, loadedImages };
};
