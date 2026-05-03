/**
 * =========================================
 * UTILITY: IMAGE URL CONVERTER
 * =========================================
 *
 * Convierte URLs de almacenamiento externo (Cloudflare R2 y compatibles)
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
  '.r2.dev',                     // Cloudflare R2 public URL
  '.r2.cloudflarestorage.com',   // Cloudflare R2 endpoint URL
  process.env.NEXT_PUBLIC_LEGACY_STORAGE_HOST || '',
  // 'b-cdn.net',             // Bunny CDN (futuro)
  // 'digitaloceanspaces.com' // DigitalOcean Spaces (futuro)
].filter(Boolean);

// Patrones genéricos para hosts de storage remoto
const STORAGE_HOST_PATTERNS = [
  /\.r2\.dev$/i,
  /\.r2\.cloudflarestorage\.com$/i,
  /storage\.com$/i,
  /cloudflarestorage\.com$/i
];

// Flag de rollout para servir R2 publico en URL directa.
// Default true para mantener compatibilidad con el comportamiento actual.
const DIRECT_R2_URLS = process.env.NEXT_PUBLIC_DIRECT_R2_URLS !== 'false';

const IMAGE_VERSION_STORAGE_KEY = 'image_url_versions_v1';

function normalizeUrlKey(url) {
  if (!url || typeof url !== 'string') return '';
  try {
    const parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return url.split('?')[0];
  }
}

function loadVersionMap() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(IMAGE_VERSION_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveVersionMap(versionMap) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(IMAGE_VERSION_STORAGE_KEY, JSON.stringify(versionMap));
  } catch {
    // Ignorar errores de almacenamiento para no romper render
  }
}

function appendVersionParam(url, version) {
  if (!version || !url) return url;
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}v=${encodeURIComponent(String(version))}`;
}

function looksLikeImageUrl(value) {
  if (!value || typeof value !== 'string') return false;

  if (value.startsWith('/assets/')) return true;
  if (value.includes('/api/images/proxy?url=')) return true;
  if (isExternalStorageUrl(value)) return true;

  return /\.(jpg|jpeg|png|webp|avif|gif|svg)(\?.*)?$/i.test(value);
}

function collectImageUrlsFromAny(input, collector, visited) {
  if (input == null) return;

  if (typeof input === 'string') {
    if (looksLikeImageUrl(input)) {
      collector.add(input);
    }
    return;
  }

  if (typeof input !== 'object') return;
  if (visited.has(input)) return;
  visited.add(input);

  if (Array.isArray(input)) {
    input.forEach((item) => collectImageUrlsFromAny(item, collector, visited));
    return;
  }

  Object.values(input).forEach((value) => {
    collectImageUrlsFromAny(value, collector, visited);
  });
}

export function getImageUrlVersion(url) {
  const key = normalizeUrlKey(url);
  if (!key) return null;
  const versionMap = loadVersionMap();
  return versionMap[key] || null;
}

export function touchImageUrlVersion(url) {
  const key = normalizeUrlKey(url);
  if (!key) return null;
  const versionMap = loadVersionMap();
  const nextVersion = Date.now();
  versionMap[key] = nextVersion;
  saveVersionMap(versionMap);
  return nextVersion;
}

export function touchImageUrlVersions(urls = []) {
  if (!Array.isArray(urls)) return;
  urls.filter(Boolean).forEach((url) => touchImageUrlVersion(url));
}

export function touchImageUrlsFromData(...dataItems) {
  const collector = new Set();
  const visited = new WeakSet();

  dataItems.forEach((item) => collectImageUrlsFromAny(item, collector, visited));

  const urls = Array.from(collector);
  if (urls.length === 0) return [];

  touchImageUrlVersions(urls);
  return urls;
}

/**
 * Detecta si una URL es de almacenamiento externo
 * @param {string} url - URL a verificar
 * @returns {boolean} True si es URL de storage externo
 */
export function isExternalStorageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const u = new URL(url);
    return (
      EXTERNAL_STORAGE_DOMAINS.some(domain => u.hostname.includes(domain)) ||
      STORAGE_HOST_PATTERNS.some(pattern => pattern.test(u.hostname))
    );
  } catch {
    return false;
  }
}

/**
 * Convierte una URL de almacenamiento externo al proxy
 * Con bypass inteligente: R2 públicas van directo, signed URLs via proxy
 * 
 * @param {string} url - URL de almacenamiento
 * @returns {string} URL del proxy, URL directa (bypass) o URL original
 */
export function resolveImageUrl(url) {
  if (!url || typeof url !== 'string') {
    return url;
  }

  const version = getImageUrlVersion(url);

  // ===== BYPASS INTELIGENTE =====
  // R2 URL pública (sin firma) + flag habilitado → sirve DIRECTO, evita proxy
  if (DIRECT_R2_URLS) {
    try {
      const parsed = new URL(url);
      
      // Bypass para R2 público: *.r2.dev sin parámetros signed
      const isPublicR2 = parsed.hostname.endsWith('.r2.dev') && 
                         !url.includes('signed') && 
                         !url.includes('token') &&
                         !url.includes('access_token');
      
      if (isPublicR2) {
        // Link directo a R2 (sin proxy)
        // Cliente descarga directo desde CDN de Cloudflare (más rápido, menos carga en server)
        console.debug(`[ImageProxy] BYPASS: ${url.substring(0, 60)}...`);
        return appendVersionParam(url, version);
      }
    } catch {
      // Ignorar parse errors y continuar con flujo normal
    }
  }

  // ===== URL LOCAL O NO-STORAGE =====
  if (!isExternalStorageUrl(url)) {
    return appendVersionParam(url, version);
  }
  
  // ===== PROXY PARA SIGNED URLS O STORAGE ALTERNATIVO =====
  // URLs firmadas o no-R2 deben pasar por proxy para validación
  const encoded = encodeURIComponent(url);
  const versionSuffix = version ? `&v=${encodeURIComponent(String(version))}` : '';
  const result = `/api/images/proxy?url=${encoded}${versionSuffix}`;
  
  console.debug(`[ImageProxy] PROXY: ${url.substring(0, 60)}...`);
  return result;
}

/**
 * Convierte múltiples URLs
 * @param {Array<string>} urls - Array de URLs
 * @returns {Array<string>} Array de URLs convertidas
 */
export function resolveImageUrls(urls) {
  if (!Array.isArray(urls)) return urls;
  return urls.map(url => resolveImageUrl(url));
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
  const proxyUrl = resolveImageUrl(url);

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

  const src = resolveImageUrl(url);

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
 * @param {string} url - URL base de storage externo
 * @param {Array<number>} widths - Array de anchos
 * @returns {string} String de srcset
 */
export function generateSrcSet(url, widths = [320, 640, 1024, 1920]) {
  if (!isExternalStorageUrl(url)) {
    return url;
  }

  return widths
    .map(w => `${resolveImageUrl(url)}&w=${w} ${w}w`)
    .join(', ');
}

export default {
  isExternalStorageUrl,
  resolveImageUrl,
  resolveImageUrls,
  getImageUrlVersion,
  touchImageUrlVersion,
  touchImageUrlVersions,
  touchImageUrlsFromData,
  getImageUrlWithFallback,
  createImageProps,
  generateSrcSet
};
