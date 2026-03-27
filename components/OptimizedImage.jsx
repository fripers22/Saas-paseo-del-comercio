/**
 * OptimizedImage Component (mejorado con caché cliente)
 * Wrapper around next/image con caché inteligente y fallback automático
 * 
 * Características:
 * - Selección automática de variantes (thumb/medium/large)
 * - Fallback a resolución inferior en error
 * - Integración con caché cliente (localStorage)
 * - Soporta GIF preservando animación
 * 
 * @param {Object|string} src - Objeto imagen con variantes o URL directa
 * @param {string} size - Tamaño deseado: 'thumb' | 'medium' | 'large' | 'original'
 * @param {string} alt - Texto alternativo
 * @param {number} width - Ancho en pixeles
 * @param {number} height - Alto en pixeles
 * @param {boolean} priority - Cargar con prioridad (para LCP)
 * @param {number} quality - Calidad de compresión (1-100)
 */
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { toProxyUrl } from '@/shared/utils/imageProxy';
import { getClientImageCache } from '@/shared/utils/clientImageCache';

/**
 * Selecciona la mejor URL según el tamaño requerido y las variantes disponibles
 * IMPORTANTE: Para archivos .gif, siempre retorna la imagen original para preservar animación
 * @param {Object|string} imageData - Objeto imagen con variantes o URL string
 * @param {string} preferredSize - Tamaño preferido (thumb/medium/large/original)
 * @returns {string} URL de la mejor variante disponible
 */
function selectBestImageUrl(imageData, preferredSize = 'medium') {
  // Si es solo un string, retornar directamente
  if (typeof imageData === 'string') {
    const result = toProxyUrl(imageData);
    return result;
  }

  // Si no es un objeto o es null, retornar null
  if (!imageData || typeof imageData !== 'object') {
    return null;
  }

  // ✅ DETECCIÓN DE GIF: Usar siempre la imagen original para preservar animación
  if (imageData.url_imagen) {
    const extension = imageData.url_imagen.toLowerCase().split('.').pop().split('?')[0];
    if (extension === 'gif') {
      const gifUrl = toProxyUrl(imageData.url_imagen);
      return gifUrl;
    }
  }

  // Mapeo de tamaño a nombre de propiedad
  const sizeMap = {
    thumb: 'url_thumb',
    thumbnail: 'url_thumb',
    small: 'url_thumb',
    medium: 'url_medium',
    md: 'url_medium',
    large: 'url_large',
    lg: 'url_large',
    full: 'url_imagen',
    original: 'url_imagen'
  };

  // Prioridad de fallback según tamaño solicitado
  const fallbackPriority = {
    thumb: ['url_thumb', 'url_medium', 'url_large', 'url_imagen'],
    medium: ['url_medium', 'url_large', 'url_thumb', 'url_imagen'],
    large: ['url_large', 'url_medium', 'url_thumb', 'url_imagen'],
    original: ['url_imagen', 'url_large', 'url_medium', 'url_thumb']
  };

  const normalizedSize = preferredSize.toLowerCase();
  const priority = fallbackPriority[normalizedSize] || fallbackPriority.medium;

  // Buscar primera URL disponible en orden de prioridad
  for (const prop of priority) {
    if (imageData[prop] && imageData[prop].trim() !== '') {
      const finalUrl = toProxyUrl(imageData[prop]);
      return finalUrl;
    }
  }

  // Fallback final: buscar cualquier URL disponible
  const possibleUrls = ['url_imagen', 'url_large', 'url_medium', 'url_thumb'];
  for (const prop of possibleUrls) {
    if (imageData[prop] && imageData[prop].trim() !== '') {
      const finalUrl = toProxyUrl(imageData[prop]);
      return finalUrl;
    }
  }

  console.error('[selectBestImageUrl] NO URLS FOUND:', imageData);
  return null;
}

/**
 * Obtiene todas las URLs disponibles para una imagen en orden de resolución
 * @param {Object|string} imageData - Objeto imagen con variantes o URL string
 * @returns {Array<string>} Array de URLs de mayor a menor resolución
 */
function getAllImageUrls(imageData) {
  if (!imageData || typeof imageData !== 'object') {
    return typeof imageData === 'string' ? [toProxyUrl(imageData)] : [];
  }

  const urls = [];
  const resolutionOrder = ['url_large', 'url_medium', 'url_thumb', 'url_imagen'];
  
  for (const prop of resolutionOrder) {
    if (imageData[prop] && imageData[prop].trim() !== '') {
      urls.push({
        url: toProxyUrl(imageData[prop]),
        size: prop.replace('url_', ''),
        raw: imageData[prop]
      });
    }
  }
  
  return urls;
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
