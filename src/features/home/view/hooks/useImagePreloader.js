/**
 * useImagePreloader.js
 * 
 * Hook para precargar imágenes antes de mostrarlas
 * Garantiza que las imágenes estén 100% cargadas en memoria
 * antes de ejecutar las animaciones de transición
 * 
 * Características:
 * - Carga paralela de múltiples imágenes
 * - Timeout por imagen
 * - Retry automático
 * - Progress tracking
 * - Manejo robusto de errores
 */

import { useState, useEffect, useCallback } from 'react';
import { PRELOAD_CONFIG } from '../config/introConfig';

const INTRO_DEBUG_LOGS = process.env.NEXT_PUBLIC_INTRO_DEBUG === 'true';

const logBrowserCacheStatus = (url) => {
  if (!INTRO_DEBUG_LOGS) {
    return;
  }

  if (typeof performance === 'undefined' || typeof performance.getEntriesByName !== 'function') {
    return;
  }

  const entries = performance.getEntriesByName(url);
  if (!entries || entries.length === 0) {
    console.log(
      '%c[INTRO_CACHE_TEST] primera carga (cache info no disponible) url=' + url,
      'color: #c62828; font-weight: 700;'
    );
    return;
  }

  const entry = entries[entries.length - 1];
  const fromCache = entry.transferSize === 0 && entry.encodedBodySize > 0;
  if (fromCache) {
    console.log(
      '%c[INTRO_CACHE_TEST] segunda carga todo cargado desde la cache url=' + url,
      'color: #2e7d32; font-weight: 700;'
    );
    return;
  }

  console.log(
    '%c[INTRO_CACHE_TEST] primera carga url=' + url +
      ' transferSize=' + entry.transferSize +
      ' encodedBodySize=' + entry.encodedBodySize,
    'color: #c62828; font-weight: 700;'
  );
};

/**
 * Precarga una imagen individual con retry y timeout
 * 
 * @param {string} url - URL de la imagen
 * @param {number} timeout - Timeout en ms
 * @param {number} retries - Número de reintentos
 * @returns {Promise<void>}
 */
const preloadSingleImage = (url, timeout = PRELOAD_CONFIG.timeout, retries = PRELOAD_CONFIG.maxRetries) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    // Timer de timeout
    const timeoutId = setTimeout(() => {
      img.src = ''; // Cancelar carga
      
      if (retries > 0) {
        preloadSingleImage(url, timeout, retries - 1)
          .then(resolve)
          .catch(reject);
      } else {
        reject(new Error(`Timeout cargando imagen: ${url}`));
      }
    }, timeout);

    // Handler de éxito
    img.onload = () => {
      clearTimeout(timeoutId);
      logBrowserCacheStatus(img.src);
      resolve();
    };

    // Handler de error
    img.onerror = () => {
      clearTimeout(timeoutId);
      
      if (retries > 0) {
        preloadSingleImage(url, timeout, retries - 1)
          .then(resolve)
          .catch(reject);
      } else {
        reject(new Error(`Error cargando imagen: ${url}`));
      }
    };

    // Iniciar carga con cache busting para forzar recarga
    const cacheBuster = `t=${Date.now()}`;
    const separator = url.includes('?') ? '&' : '?';
    const finalUrl = PRELOAD_CONFIG.cacheBuster ? `${url}${separator}${cacheBuster}` : url;

    img.src = finalUrl;
  });
};

/**
 * Hook para precargar múltiples imágenes
 * 
 * @param {Array<string>} imageUrls - Array de URLs de imágenes
 * @returns {Object} - { imagesLoaded, loadingProgress, error }
 */
export const useImagePreloader = (imageUrls = []) => {
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [error, setError] = useState(null);

  // Función para cargar todas las imágenes
  const loadImages = useCallback(async () => {
    if (!imageUrls || imageUrls.length === 0) {
      setImagesLoaded(true);
      setLoadingProgress(100);
      return;
    }

    try {
      let loadedCount = 0;

      // Wrapper para trackear progreso
      const loadWithProgress = async (url) => {
        try {
          await preloadSingleImage(url);
          loadedCount++;
          const progress = Math.round((loadedCount / imageUrls.length) * 100);
          setLoadingProgress(progress);
        } catch (err) {
          throw err;
        }
      };

      // Cargar todas en paralelo usando Promise.all
      await Promise.all(imageUrls.map(url => loadWithProgress(url)));

      // Pequeño delay (100ms) para asegurar que el navegador ha composado
      // el frame visual después de la decodificación de imágenes
      await new Promise(resolve => setTimeout(resolve, 100));

      // Todas cargadas y visualmente listas
      setImagesLoaded(true);
      setError(null);
      
    } catch (err) {
      setError(err.message);
      
      // Continuar de todas formas después de 2 segundos
      // Para no bloquear la experiencia indefinidamente
      setTimeout(() => {
        setImagesLoaded(true);
      }, 2000);
    }
  }, [imageUrls]);

  // Ejecutar carga al montar o cuando cambien las URLs
  useEffect(() => {
    setImagesLoaded(false);
    setLoadingProgress(0);
    setError(null);
    
    loadImages();
  }, [loadImages]);

  return {
    imagesLoaded,      // boolean: true cuando todas cargaron
    loadingProgress,   // number: 0-100 porcentaje de progreso
    error,             // string|null: mensaje de error si hubo
  };
};

export default useImagePreloader;
