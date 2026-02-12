/**
 * =========================================
 * UTILITY: IMAGE URL CONVERTER
 * =========================================
 *
 * Convierte URLs de almacenamiento externo (Contabo, Cloudflare R2, etc.)
 * para ser servidas a través del proxy interno de Next.js.
 * 
 * NOTA: Este archivo se ejecuta en el cliente (browser).
 * Para lógica de servidor, usa ImageStorageService (lib/storage/)
 *
 * @module src/shared/utils/imageProxy
 * @description Funciones para manejar URLs de imágenes con proxy
 * @author Comercio en Santander
 * @created 2026-02-07
 * @updated 2026-02-09 (refactor: almacenamiento centralizado)
 */

// Dominios de almacenamiento externo (agregar nuevos providers aquí)
const EXTERNAL_STORAGE_DOMAINS = [
  'usc1.contabostorage.com', // Contabo S3 (actual)
  // 'r2.dev',                // Cloudflare R2 (futuro)
  // 'b-cdn.net',             // Bunny CDN (futuro)
  // 'digitaloceanspaces.com' // DigitalOcean Spaces (futuro)
];

/**
 * Detecta si una URL es de almacenamiento externo
 * @param {string} url - URL a verificar
 * @returns {boolean} True si es URL de storage externo
 */
export function isExternalStorageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const u = new URL(url);
    return EXTERNAL_STORAGE_DOMAINS.some(domain => u.hostname.includes(domain));
  } catch {
    return false;
  }
}

/**
 * Detecta si una URL es de Contabo (retrocompatibilidad)
 * @deprecated Use isExternalStorageUrl() en su lugar
 * @param {string} url - URL a verificar
 * @returns {boolean} True si es URL de Contabo
 */
export function isContaboUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const u = new URL(url);
    return u.hostname === 'usc1.contabostorage.com';
  } catch {
    return false;
  }
}

/**
 * Convierte una URL de almacenamiento externo al proxy
 * @param {string} url - URL de almacenamiento
 * @returns {string} URL del proxy o URL original si no es almacenamiento externo
 */
export function toProxyUrl(url) {
  console.log('[toProxyUrl] INPUT:', url);
  
  if (!url || !isExternalStorageUrl(url)) {
    console.log('[toProxyUrl] NOT EXTERNAL, RETURN AS-IS:', url);
    return url;
  }
  
  // Codificar URL para parámetro query
  const encoded = encodeURIComponent(url);
  const result = `/api/images/proxy?url=${encoded}`;
  console.log('[toProxyUrl] CONTABO DETECTED, PROXIED:', { original: url, proxied: result });
  return result;
}

/**
 * Convierte múltiples URLs
 * @param {Array<string>} urls - Array de URLs
 * @returns {Array<string>} Array de URLs convertidas
 */
export function toProxyUrls(urls) {
  if (!Array.isArray(urls)) return urls;
  return urls.map(url => toProxyUrl(url));
}

/**
 * Obtiene una imagen con fallback si el storage externo no está disponible
 * @param {string} url - URL original
 * @param {Object} options - Opciones
 * @param {string} options.fallback - URL de fallback
 * @param {number} options.timeout - Timeout en ms
 * @returns {Promise<string>} URL para usar (proxy o fallback)
 */
export async function getImageUrlWithFallback(url, options = {}) {
  const { 
    fallback = null, 
    timeout = 3000 
  } = options;

  if (!isExternalStorageUrl(url)) {
    return url;
  }

  // Usar proxy
  const proxyUrl = toProxyUrl(url);

  // En el navegador, verificar si el proxy está disponible
  if (typeof window !== 'undefined') {
    try {
      const response = await Promise.race([
        fetch(proxyUrl, { method: 'HEAD' }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('timeout')), timeout)
        ),
      ]);

      if (response.ok) {
        return proxyUrl;
      }
    } catch (err) {
      // Proxy no disponible, usar fallback si existe
      if (fallback) {
        console.warn(`[IMAGE_PROXY] Usando fallback para: ${url}`);
        return fallback;
      }
    }
  }

  return proxyUrl;
}

/**
 * Crea un objeto con propiedades de image optimizadas
 * para Next.js Image component o img
 * @param {string} url - URL de la imagen
 * @param {Object} options - Opciones
 * @returns {Object} { src, alt, ... }
 */
export function createImageProps(url, options = {}) {
  const { 
    alt = 'Imagen', 
    fallback = null,
    width = null,
    height = null,
    lazy = true
  } = options;

  const src = toProxyUrl(url);

  return {
    src,
    alt,
    ...(width && { width }),
    ...(height && { height }),
    loading: lazy ? 'lazy' : 'eager',
    // Propiedades para <img>
    onError: fallback ? (e) => {
      if (fallback) {
        e.target.src = fallback;
      }
    } : undefined
  };
}

/**
 * Genera srcset para Next.js Image con tamaños múltiples
 * @param {string} url - URL base de Contabo
 * @param {Array<number>} widths - Array de anchos
 * @returns {string} String de srcset
 */
export function generateSrcSet(url, widths = [320, 640, 1024, 1920]) {
  if (!isContaboUrl(url)) {
    return url;
  }

  return widths
    .map(w => `${toProxyUrl(url)}&w=${w} ${w}w`)
    .join(', ');
}

export default {
  isContaboUrl,
  toProxyUrl,
  toProxyUrls,
  getImageUrlWithFallback,
  createImageProps,
  generateSrcSet
};
