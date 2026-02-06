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
        console.warn(`[ImagePreloader] Timeout en ${url}, reintentando... (${retries} intentos restantes)`);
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
      console.log(`[ImagePreloader] ✓ Cargada: ${url}`);
      resolve();
    };

    // Handler de error
    img.onerror = () => {
      clearTimeout(timeoutId);
      
      if (retries > 0) {
        console.warn(`[ImagePreloader] Error en ${url}, reintentando... (${retries} intentos restantes)`);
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
    img.src = `${url}${separator}${cacheBuster}`;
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
      console.log(`[ImagePreloader] Iniciando precarga de ${imageUrls.length} imágenes...`);
      
      let loadedCount = 0;

      // Wrapper para trackear progreso
      const loadWithProgress = async (url) => {
        try {
          await preloadSingleImage(url);
          loadedCount++;
          const progress = Math.round((loadedCount / imageUrls.length) * 100);
          setLoadingProgress(progress);
        } catch (err) {
          console.error(`[ImagePreloader] Error en ${url}:`, err.message);
          throw err;
        }
      };

      // Cargar todas en paralelo usando Promise.all
      await Promise.all(imageUrls.map(url => loadWithProgress(url)));

      // Todas cargadas exitosamente
      console.log('[ImagePreloader] ✓ Todas las imágenes cargadas exitosamente');
      setImagesLoaded(true);
      setError(null);
      
    } catch (err) {
      console.error('[ImagePreloader] Error durante precarga:', err.message);
      setError(err.message);
      
      // Continuar de todas formas después de 2 segundos
      // Para no bloquear la experiencia indefinidamente
      setTimeout(() => {
        console.warn('[ImagePreloader] Continuando a pesar del error...');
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
