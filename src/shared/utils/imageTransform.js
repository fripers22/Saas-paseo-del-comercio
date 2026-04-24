/**
 * Utilidad para construir URLs de imagen via Cloudflare R2 Transform.
 * Reemplaza la logica de selectBestImageUrl + toProxyUrl + variantes pre-generadas.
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

const SIZE_PARAMS = {
  thumb: 'w=300&h=300&q=80&f=webp&fit=cover',
  small: 'w=300&h=300&q=80&f=webp&fit=cover',
  medium: 'w=800&h=800&q=85&f=webp&fit=cover',
  md: 'w=800&h=800&q=85&f=webp&fit=cover',
  large: 'w=1400&h=1400&q=90&f=webp&fit=cover',
  lg: 'w=1400&h=1400&q=90&f=webp&fit=cover',
  original: null,
  full: null,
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
 * @param {string} [size='medium'] - Tamano deseado: 'thumb'|'medium'|'large'|'original'
 * @returns {string|null} URL con transform aplicado, URL legacy como fallback, o null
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
 * - Si es origen R2, construye URL de transform
 * - Si es otro origen, devuelve sin cambios
 */
function applyTransform(url, size) {
  if (!url || typeof url !== 'string') return null;
  if (isAlreadyTransformed(url)) return url;

  const params = SIZE_PARAMS[size] ?? SIZE_PARAMS.medium;

  if (isR2Origin(url)) {
    const path = extractR2Path(url);
    return params ? `${TRANSFORM_BASE_URL}/${path}?${params}` : `${TRANSFORM_BASE_URL}/${path}`;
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
