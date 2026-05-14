/**
 * useStoreImagePreloader.js
 *
 * Hook para precargar imágenes de tienda (fachada y productos)
 * antes de mostrarlas, reduciendo el perceived loading time
 *
 * Características:
 * - Carga paralela de múltiples imágenes
 * - Timeout por imagen
 * - Retry automático
 */

import { useState, useEffect, useCallback } from 'react';

const STORE_PRELOAD_CONFIG = {
  timeout: 8000,        // Timeout máximo por imagen (8 segundos)
  maxRetries: 2,         // Número de reintentos si falla
};

/**
 * Precarga una imagen individual con retry y timeout
 */
const preloadSingleImage = (url, timeout = STORE_PRELOAD_CONFIG.timeout, retries = STORE_PRELOAD_CONFIG.maxRetries) => {
  return new Promise((resolve, reject) => {
    if (!url) {
      resolve();
      return;
    }

    const img = new Image();

    const timeoutId = setTimeout(() => {
      img.src = '';

      if (retries > 0) {
        preloadSingleImage(url, timeout, retries - 1)
          .then(resolve)
          .catch(reject);
      } else {
        reject(new Error(`Timeout cargando imagen: ${url}`));
      }
    }, timeout);

    img.onload = () => {
      clearTimeout(timeoutId);
      resolve();
    };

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

    img.src = url;
  });
};

/**
 * Hook para precargar imágenes de tienda
 *
 * @param {Object} store - Datos de la tienda
 * @param {Array} products - Lista de productos
 * @param {boolean} isMobile - Si es vista móvil
 * @returns {Object} - { imagesLoaded, preloadImages }
 */
export const useStoreImagePreloader = (store, products = [], isMobile = false) => {
  const [imagesLoaded, setImagesLoaded] = useState(false);

  // Construir lista de URLs a precargar
  const preloadUrls = useCallback(() => {
    const urls = [];

    // Fachada de la tienda
    if (store?.facadeImage) {
      urls.push(store.facadeImage);
    }
    if (store?.facadeImageMobile) {
      urls.push(store.facadeImageMobile);
    }
    if (store?.image || store?.logo) {
      urls.push(store.image || store.logo);
    }

    // Productos (primeras imágenes nada más para no sobrecargar)
    if (products && products.length > 0) {
      const productUrls = products
        .slice(0, 12) // Máximo 12 productos para evitar sobrecarga
        .map(p => p.image)
        .filter(Boolean);
      urls.push(...productUrls);
    }

    return urls;
  }, [store, products]);

  const loadImages = useCallback(async () => {
    const urls = preloadUrls();

    if (urls.length === 0) {
      setImagesLoaded(true);
      return;
    }

    try {
      // Cargar en paralelo
      await Promise.all(urls.map(url => preloadSingleImage(url)));
      setImagesLoaded(true);
    } catch (err) {
      console.warn('Error en precarga de imágenes:', err.message);
      // Continuar de todas formas después de 2 segundos
      setTimeout(() => setImagesLoaded(true), 2000);
    }
  }, [preloadUrls]);

  useEffect(() => {
    setImagesLoaded(false);
    loadImages();
  }, [loadImages]);

  return {
    imagesLoaded,
    preloadImages: loadImages,
  };
};

export default useStoreImagePreloader;
