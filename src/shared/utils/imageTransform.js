/**
 * Utilidad para construir URLs de imagen via Cloudflare R2 Transform.
 * Reemplaza la logica legacy de proxy y variantes pre-generadas.
 *
 * @module src/shared/utils/imageTransform
 */

const TRANSFORM_BASE_URL =
  process.env.NEXT_PUBLIC_IMAGE_TRANSFORM_URL || 'https://images.paseodelcomercio.com';

// Dominios de origen R2 (img.* es el bucket directo, images.* es el transform)
const R2_ORIGIN_HOSTS = [
  'img.paseodelcomercio.com',
  'pub-5ac18bb135b54199bf43e5a95bdaf10f.r2.dev',
];

/**
 * Configuración de tamaños optimizados para Cloudflare R2 Transform.
 * 11 tamaños precisos basados en contenedores reales del frontend.
 * 
 * @see .github/tasks/PLAN-IMG-OPTIMIZATION-BY-CONTAINER.md
 */
const SIZE_PARAMS = {
  // ===== TAMAÑOS OPTIMIZADOS (2026-05) =====
  
  // Iconos y miniaturas muy pequeñas
  micro:   'w=40&h=40&q=90&f=webp&fit=cover',    // Footer icons, badges, social icons (40px)
  tiny:    'w=80&h=80&q=90&f=webp&fit=cover',    // Search results, avatars, small buttons (80px)
  icon:    'w=120&h=120&q=92&f=webp&fit=cover',  // Store logos mini, thumbnails, review images (120px)
  
  // Cards pequeñas y medianas
  xsmall:  'w=180&h=180&q=92&f=webp&fit=cover',  // Store stand logos, dashboard logos (180px)
  small:   'w=240&h=240&q=92&f=webp&fit=cover',  // PlazaCards Home, previews, team photos (240px)
  card:    'w=320&h=320&q=92&f=webp&fit=cover',  // Product/Store cards, filtro cards (320px)
  
  // Imágenes medianas
  medium:  'w=400&h=400&q=92&f=webp&fit=cover',  // Sliders, previews, marketing images (400px)
  mdlarge: 'w=600&h=600&q=95&f=webp&fit=cover',  // Product modals, store banners (600px)
  
  // Imágenes grandes
  large:   'w=800&h=800&q=95&f=webp&fit=cover',  // Galería principal, product page (800px)
  xlarge:  'w=1000&h=1000&q=95&f=webp&fit=cover',// Review modals, gallery modals (1000px)
  xxlarge: 'w=1200&h=1200&q=98&f=webp&fit=cover',// Organization banners, intro screens, PlazaCards (1200px) - q=98 para máxima nitidez en Retina 3x
  
  // Banners hero ancho completo
  hero:    'w=2560&h=800&q=100&f=webp&fit=cover', // Hero banners full-width, CategoryHeader (2560x800) - máxima resolución y calidad para computadores y pantallas 4K
  
  // Sin procesamiento
  original: null,
  full: null,
  
  // ===== DEPRECATED (mantener compatibilidad backward) =====
  thumb: 'w=240&h=240&q=92&f=webp&fit=cover', // Alias de 'small' - Migrar a tamaños específicos
  md:    'w=400&h=400&q=92&f=webp&fit=cover', // Alias de 'medium' - Migrar a tamaños específicos
  lg:    'w=800&h=800&q=95&f=webp&fit=cover', // Alias de 'large' - Migrar a tamaños específicos
};

/**
 * Extrae el path relativo de una URL de R2 (sin query string ni dominio).
 * Ej: https://img.paseodelcomercio.com/tiendas/logo.jpg -> tiendas/logo.jpg
 */
function extractR2Path(url) {
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/^\//, '');
  } catch {
    return url;
  }
}

/**
 * Verifica si una URL ya es del dominio de transform (no re-transformar).
 */
function isAlreadyTransformed(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const { hostname } = new URL(url);
    return hostname === new URL(TRANSFORM_BASE_URL).hostname;
  } catch {
    return false;
  }
}

/**
 * Verifica si una URL es de un origen R2 que soporta transform.
 */
function isR2Origin(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const { hostname } = new URL(url);
    return R2_ORIGIN_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/**
 * Construye una URL de imagen con Cloudflare R2 Transform.
 *
 * @param {string|Object} imageData - URL string o objeto con campos url_imagen/url_large/etc.
 * @param {string} [size='medium'] - Tamaño deseado. Opciones:
 *   - 'micro' (40px q=90): Footer icons, badges, social buttons
 *   - 'tiny' (80px q=90): Search results, avatars, small UI elements
 *   - 'icon' (120px q=92): Store logos mini, thumbnails, review images
 *   - 'xsmall' (180px q=92): Store stand logos, dashboard logos
 *   - 'small' (240px q=92): PlazaCards, previews, team photos
 *   - 'card' (320px q=92): Product/Store cards, filtro cards
 *   - 'medium' (400px q=92): Sliders, previews, marketing images [DEFAULT]
 *   - 'mdlarge' (600px q=95): Product modals, store banners
 *   - 'large' (800px q=95): Gallery main, product page
 *   - 'xlarge' (1000px q=95): Review modals, gallery modals
 *   - 'xxlarge' (1200px q=95): Organization banners, intro screens
 *   - 'original': No transform, imagen original
 *   - 'thumb' [DEPRECATED]: Alias de 'small', migrar a tamaños específicos
 * @returns {string|null} URL con transform aplicado, URL legacy como fallback, o null
 * 
 * @example
 * buildImageUrl('https://img.paseodelcomercio.com/products/img.jpg', 'card')
 * // => 'https://images.paseodelcomercio.com/products/img.jpg?w=320&h=320&q=92&f=webp&fit=cover'
 * 
 * buildImageUrl({ url_imagen: 'tiendas/logo.png' }, 'icon')
 * // => 'https://images.paseodelcomercio.com/tiendas/logo.png?w=120&h=120&q=92&f=webp&fit=cover'
 */
export function buildImageUrl(imageData, size = 'medium') {
  if (typeof imageData === 'string') {
    return applyTransform(imageData, size);
  }

  if (!imageData || typeof imageData !== 'object') return null;

  // GIF: preservar animacion, siempre original sin transform
  const source = imageData.url_imagen || imageData.url_large || imageData.url_medium || imageData.url_thumb;
  if (source) {
    const ext = source.toLowerCase().split('.').pop().split('?')[0];
    if (ext === 'gif') return source;
  }

  if (imageData.url_imagen) {
    return applyTransform(imageData.url_imagen, size);
  }

  const fallbackOrder = ['url_large', 'url_medium', 'url_thumb'];
  for (const field of fallbackOrder) {
    if (imageData[field]?.trim()) {
      return applyTransform(imageData[field], size);
    }
  }

  return null;
}

/**
 * Aplica los parametros de transform a una URL.
 * - Si ya es del CDN transform, devuelve tal cual
 * - Si es origen R2, construye URL de transform (o retorna original si size=original/full)
 * - Si es otro origen, devuelve sin cambios
 */
function applyTransform(url, size) {
  if (!url || typeof url !== 'string') return null;
  if (isAlreadyTransformed(url)) return url;

  // Si el size existe en SIZE_PARAMS, usarlo; sino, usar medium como fallback
  const params = size in SIZE_PARAMS ? SIZE_PARAMS[size] : SIZE_PARAMS.medium;

  if (isR2Origin(url)) {
    // Si no hay params (original/full), retornar URL original sin transform
    if (!params) return url;
    const path = extractR2Path(url);
    return `${TRANSFORM_BASE_URL}/${path}?${params}`;
  }

  return url;
}

/**
 * Devuelve URLs de transform para srcSet/preload.
 * @param {string|Object} imageData
 * @returns {Object} { thumb, medium, large, original }
 */
export function buildImageSrcSet(imageData) {
  return {
    thumb: buildImageUrl(imageData, 'thumb'),
    medium: buildImageUrl(imageData, 'medium'),
    large: buildImageUrl(imageData, 'large'),
    original: buildImageUrl(imageData, 'original'),
  };
}
