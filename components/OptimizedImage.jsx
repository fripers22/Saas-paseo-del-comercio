/**
 * OptimizedImage Component
 * Wrapper around next/image with smart defaults and variant support
 * 
 * Soporta variantes optimizadas (thumb/medium/large) generadas por el sistema
 * Automáticamente selecciona la mejor variante según el tamaño especificado
 * Proporciona fallback a imagen original si no hay variantes disponibles
 * 
 * @param {Object|string} src - Objeto imagen con variantes o URL directa
 * @param {string} src.url_thumb - URL variante thumbnail (300px)
 * @param {string} src.url_medium - URL variante medium (800px)
 * @param {string} src.url_large - URL variante large (1600px)
 * @param {string} src.url_imagen - URL imagen original (fallback)
 * @param {string} size - Tamaño deseado: 'thumb' | 'medium' | 'large' | 'original'
 * @param {string} alt - Texto alternativo
 * @param {number} width - Ancho en pixeles
 * @param {number} height - Alto en pixeles
 * @param {boolean} priority - Cargar con prioridad (para LCP)
 * @param {number} quality - Calidad de compresión (1-100)
 */
import Image from 'next/image';
import { toProxyUrl } from '@/shared/utils/imageProxy';

/**
 * Selecciona la mejor URL según el tamaño requerido y las variantes disponibles
 * IMPORTANTE: Para archivos .gif, siempre retorna la imagen original para preservar animación
 * @param {Object|string} imageData - Objeto imagen con variantes o URL string
 * @param {string} preferredSize - Tamaño preferido (thumb/medium/large/original)
 * @returns {string} URL de la mejor variante disponible
 */
function selectBestImageUrl(imageData, preferredSize = 'medium') {
  console.log('[selectBestImageUrl] INPUT:', {
    imageData: typeof imageData === 'object' ? {
      url_imagen: imageData?.url_imagen,
      url_thumb: imageData?.url_thumb,
      url_medium: imageData?.url_medium,
      url_large: imageData?.url_large
    } : imageData,
    preferredSize,
    typeOf: typeof imageData
  });
  
  // Si es solo un string, retornar directamente
  if (typeof imageData === 'string') {
    const result = toProxyUrl(imageData);
    console.log('[selectBestImageUrl] STRING → PROXY:', result);
    return result;
  }

  // Si no es un objeto o es null, retornar null
  if (!imageData || typeof imageData !== 'object') {
    console.warn('[selectBestImageUrl] NULL/INVALID INPUT:', imageData);
    return null;
  }

  // ✅ DETECCIÓN DE GIF: Usar siempre la imagen original para preservar animación
  if (imageData.url_imagen) {
    const extension = imageData.url_imagen.toLowerCase().split('.').pop().split('?')[0];
    if (extension === 'gif') {
      const gifUrl = toProxyUrl(imageData.url_imagen);
      console.log('[selectBestImageUrl] GIF DETECTED → ORIGINAL:', gifUrl);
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
      console.log('[selectBestImageUrl] FOUND:', { prop, original: imageData[prop], proxied: finalUrl });
      return finalUrl;
    } else {
      console.log('[selectBestImageUrl] SKIP:', { prop, value: imageData[prop] });
    }
  }

  // Fallback final: buscar cualquier URL disponible
  const possibleUrls = ['url_imagen', 'url_large', 'url_medium', 'url_thumb'];
  for (const prop of possibleUrls) {
    if (imageData[prop] && imageData[prop].trim() !== '') {
      const finalUrl = toProxyUrl(imageData[prop]);
      console.warn('[selectBestImageUrl] FALLBACK:', { prop, original: imageData[prop], proxied: finalUrl });
      return finalUrl;
    }
  }

  console.error('[selectBestImageUrl] NO URLS FOUND:', imageData);
  return null;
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
  // Seleccionar mejor URL según tamaño y variantes disponibles
  const imageUrl = selectBestImageUrl(src, size);
  
  // Si no hay URL válida, mostrar fallback o null
  if (!imageUrl) {
    if (fallback) {
      return <div className={className} style={style}>{fallback}</div>;
    }
    return null;
  }
  
  // Detectar si es imagen local o externa
  const isLocal = imageUrl.startsWith('/');
  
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
