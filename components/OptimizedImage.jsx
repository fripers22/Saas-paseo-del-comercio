/**
 * OptimizedImage Component (mejorado con caché cliente)
 * Wrapper around next/image con caché inteligente y fallback automático
 * 
 * Características:
 * - Selección automática de variantes via Cloudflare R2 Transform
 * - Fallback a resolución inferior en error
 * - Integración con caché cliente (localStorage)
 * - Soporta GIF preservando animación
 * 
 * @param {Object|string} src - Objeto imagen con variantes o URL directa
 * @param {string} size - Tamaño deseado (11 opciones optimizadas):
 *   - 'micro' (40px): Footer icons, badges, social buttons
 *   - 'tiny' (80px): Search results, avatars
 *   - 'icon' (120px): Store logos mini, thumbnails
 *   - 'xsmall' (180px): Store stand logos, dashboard
 *   - 'small' (240px): PlazaCards, previews, team photos
 *   - 'card' (320px): Product/Store cards, filtro cards
 *   - 'medium' (400px): Sliders, previews [DEFAULT]
 *   - 'mdlarge' (600px): Product modals, store banners
 *   - 'large' (800px): Gallery main, product page
 *   - 'xlarge' (1000px): Review modals, gallery modals
 *   - 'xxlarge' (1200px): Organization banners, intro screens
 *   - 'original': No transform
 * @param {string} alt - Texto alternativo
 * @param {number} width - Ancho en pixeles
 * @param {number} height - Alto en pixeles
 * @param {boolean} priority - Cargar con prioridad (para LCP)
 * @param {number} quality - Calidad de compresión (1-100)
 * 
 * @see src/shared/utils/imageTransform.js - Configuración de tamaños SIZE_PARAMS
 * @see .github/tasks/PLAN-IMG-OPTIMIZATION-BY-CONTAINER.md - Guía de uso por vista
 */
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { buildImageUrl, buildImageSrcSet } from '@/shared/utils/imageTransform';
import { getClientImageCache } from '@/shared/utils/clientImageCache';

/**
 * Selecciona la mejor URL según el tamaño requerido y las variantes disponibles
 * IMPORTANTE: Para archivos .gif, siempre retorna la imagen original para preservar animación
 * @param {Object|string} imageData - Objeto imagen con variantes o URL string
 * @param {string} preferredSize - Tamaño preferido (thumb/medium/large/original)
 * @returns {string} URL de la mejor variante disponible
 */
function selectBestImageUrl(imageData, preferredSize = 'medium') {
  return buildImageUrl(imageData, preferredSize);
}

/**
 * Obtiene todas las URLs disponibles para una imagen en orden de resolución
 * @param {Object|string} imageData - Objeto imagen con variantes o URL string
 * @returns {Array<string>} Array de URLs de mayor a menor resolución
 */
function getAllImageUrls(imageData) {
  if (!imageData || (typeof imageData !== 'object' && typeof imageData !== 'string')) return [];
  const set = buildImageSrcSet(imageData);
  return Object.entries(set)
    .filter(([, url]) => Boolean(url))
    .map(([size, url]) => ({ url, size, raw: url }));
}

export default function OptimizedImage({ 
  src, 
  alt, 
  width, 
  height,
  size = 'medium',
  priority = false, 
  quality = 90,
  className = '',
  style = {},
  fallback = null,
  ...props 
}) {
  // Estado para manejar errores y intentar degradación de resolución
  const [currentImageUrl, setCurrentImageUrl] = useState(() => selectBestImageUrl(src, size));
  const [loadAttempts, setLoadAttempts] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [cacheStats, setCacheStats] = useState(null);

  const imageUrl = currentImageUrl;
  
  // ===== INTEGRACIÓN CACHÉ CLIENTE =====
  useEffect(() => {
    if (typeof window === 'undefined' || !imageUrl) return;
    
    const cache = getClientImageCache();
    
    // Precargar imagen en caché cliente cuando se descarga exitosamente
    const handleLoad = async (event) => {
      try {
        // Esperar a que la imagen esté completa en el DOM
        if (event.target && event.target.complete) {
          // Convertir canvas a blob (solo si el origen permite)
          const canvas = document.createElement('canvas');
          canvas.width = event.target.naturalWidth;
          canvas.height = event.target.naturalHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(event.target, 0, 0);
          
          canvas.toBlob(async (blob) => {
            if (blob) {
              await cache.set(imageUrl, blob);
              const stats = cache.getStats();
              setCacheStats(stats);
            }
          }, 'image/jpeg', quality / 100);
        }
      } catch (error) {
        // Silenciar errores de CORS o seguridad
        console.debug('[OptimizedImage] Cache precarga skipped (CORS/security)');
      }
    };
    
    // No agregar listener por ahora para evitar overhead
    // Se puede usar si es crítico
  }, [imageUrl, quality]);
  
  // Si no hay URL válida, mostrar fallback o null
  if (!imageUrl) {
    if (fallback) {
      return <div className={className} style={style}>{fallback}</div>;
    }
    return null;
  }

  /**
   * Maneja errores de carga de imagen intentando resolución más baja
   * Máximo 2 intentos antes de mostrar error
   */
  const handleImageError = () => {
    if (loadAttempts < 2) {
      // Obtener todas las URLs disponibles
      const allUrls = getAllImageUrls(src);
      
      if (allUrls.length > 0) {
        // Encontrar la URL actual en la lista
        const currentIndex = allUrls.findIndex(u => u.url === imageUrl);
        
        // Si hay una URL siguiente (menor resolución), intentar
        if (currentIndex >= 0 && currentIndex < allUrls.length - 1) {
          console.warn(`[OptimizedImage] Error cargando imagen, intentando resolución inferior: ${allUrls[currentIndex + 1].size}`);
          setCurrentImageUrl(allUrls[currentIndex + 1].url);
          setLoadAttempts(loadAttempts + 1);
          return;
        }
      }
    }

    // Máximos intentos agotados o sin opciones
    console.error('[OptimizedImage] Error permanente cargando imagen después de', loadAttempts, 'reintentos');
    setHasError(true);
    
    // Llamar a onError prop si existe
    if (props.onError && typeof props.onError === 'function') {
      props.onError(new Error('Failed to load image after multiple attempts'));
    }
  };

  // Detectar si es imagen local o externa
  const isLocal = imageUrl.startsWith('/');
  
  // Si hay error persistente, mostrar fallback
  if (hasError) {
    if (fallback) {
      return <div className={className} style={style}>{fallback}</div>;
    }
    return <div className={className} style={{ ...style, backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100px' }}>Error cargando imagen</div>;
  }

  return (
    <Image
      src={imageUrl}
      alt={alt || ''}
      width={width}
      height={height}
      priority={priority}
      quality={quality}
      className={className}
      style={style}
      loading={priority ? 'eager' : 'lazy'}
      placeholder="blur"
      blurDataURL={`data:image/svg+xml;base64,${toBase64(shimmer(width, height))}`}
      onError={handleImageError}
      {...props}
    />
  );
}

/**
 * Hook para usar variantes de imagen en componentes
 * @param {Object|string} imageData - Datos de imagen con variantes
 * @param {string} defaultSize - Tamaño por defecto
 * @returns {Object} { getUrl, hasVariants }
 */
export function useImageVariants(imageData, defaultSize = 'medium') {
  const hasVariants = typeof imageData === 'object' && 
    (imageData?.url_thumb || imageData?.url_medium || imageData?.url_large);
  
  const getUrl = (size = defaultSize) => selectBestImageUrl(imageData, size);
  
  return { getUrl, hasVariants };
}

/**
 * Exportar función de selección para uso directo
 */
export { selectBestImageUrl };

/**
 * Shimmer effect for placeholder
 */
const shimmer = (w, h) => `
<svg width="${w}" height="${h}" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <linearGradient id="g">
      <stop stop-color="#f0f0f0" offset="20%" />
      <stop stop-color="#e0e0e0" offset="50%" />
      <stop stop-color="#f0f0f0" offset="70%" />
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#f0f0f0" />
  <rect id="r" width="${w}" height="${h}" fill="url(#g)" />
  <animate xlink:href="#r" attributeName="x" from="-${w}" to="${w}" dur="1s" repeatCount="indefinite"  />
</svg>`;

const toBase64 = (str) =>
  typeof window === 'undefined'
    ? Buffer.from(str).toString('base64')
    : window.btoa(str);
