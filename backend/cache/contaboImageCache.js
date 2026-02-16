/**
 * =========================================
 * CACHE DE IMÁGENES CONTABO (SERVIDOR)
 * =========================================
 * 
 * Sistema de cache separado para imágenes descargadas desde Contabo S3.
 * Las URLs se cachean en dataCache (1h), pero las imágenes (buffers) 
 * se cachean aquí en memoria del servidor durante 4-6 horas.
 * 
 * OBJETIVO:
 * - Evitar descargar la misma imagen 10+ veces/sesión
 * - Reducir uso de ancho de banda hacia Contabo
 * - Mejorar performance en navegación de usuarios
 * - Sin afectar CRUD de imágenes (invalidación manual)
 * 
 * DIFERENCIA CON dataCache:
 * - dataCache: mantiene URLs en memoria (pequeño, 1h)
 * - contaboImageCache: mantiene buffers de imágenes (grande, 4-6h)
 * 
 * @module backend/cache/contaboImageCache
 * @created 2026-02-13
 */

import NodeCache from 'node-cache';

// =========================================
// CONFIGURACIÓN
// =========================================

// TTL más largo que dataCache porque imágenes son más estables que URLs
// 4 horas = tiempo de sesión típica de usuario
const CACHE_CONFIG = {
  stdTTL: 14400,          // 4 horas (14400 segundos)
  checkperiod: 1800,      // Verificar expiración cada 30 minutos
  useClones: false,       // No clonar (mejor performance con buffers)
  maxKeys: 2000,          // Máximo 2000 imágenes diferentes
};

// Instancia única de cache (Singleton)
const contaboImageCache = new NodeCache(CACHE_CONFIG);

// Colores para logs
const LOG_COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

// =========================================
// FUNCIONES PÚBLICAS
// =========================================

/**
 * Obtener imagen del cache o retornar null
 * Se usa desde ContaboAdapter.downloadImage()
 * 
 * @param {string} imageUrl - URL completa de Contabo
 * @returns {Buffer|null} Buffer de la imagen o null si no está en cache
 */
export function getCachedImage(imageUrl) {
  if (!imageUrl) return null;

  const cached = contaboImageCache.get(imageUrl);

  if (cached) {
    console.log(
      `${LOG_COLORS.yellow}[CONTABO_IMAGE_CACHE] HIT para imagen (${cached.length} bytes)${LOG_COLORS.reset}`
    );
    return cached;
  }

  return null;
}

/**
 * Guardar imagen en cache
 * Se usa desde ContaboAdapter.downloadImage() después de descargar
 * 
 * @param {string} imageUrl - URL completa de Contabo
 * @param {Buffer} imageBuffer - Buffer de la imagen
 * @returns {boolean} true si se guardó correctamente
 */
export function setCachedImage(imageUrl, imageBuffer) {
  if (!imageUrl || !imageBuffer) return false;

  try {
    contaboImageCache.set(imageUrl, imageBuffer);

    console.log(
      `${LOG_COLORS.green}[CONTABO_IMAGE_CACHE] Guardado: ${imageUrl.substring(0, 60)}... (${imageBuffer.length} bytes)${LOG_COLORS.reset}`
    );

    return true;
  } catch (error) {
    console.error(`${LOG_COLORS.red}[CONTABO_IMAGE_CACHE] Error guardando:${LOG_COLORS.reset}`, error.message);
    return false;
  }
}

/**
 * Invalidar imagen específica
 * Se llama cuando se actualiza/elimina una imagen
 * 
 * @param {string} imageUrl - URL a invalidar
 * @returns {boolean} true si se eliminó
 */
export function invalidateImage(imageUrl) {
  if (!imageUrl) return false;

  const deleted = contaboImageCache.del(imageUrl);

  if (deleted > 0) {
    console.log(
      `${LOG_COLORS.yellow}[CONTABO_IMAGE_CACHE] ✓ Invalidado: ${imageUrl.substring(0, 60)}...${LOG_COLORS.reset}`
    );
    return true;
  }

  return false;
}

/**
 * Invalidar múltiples imágenes
 * Se usa cuando se actualiza plazoleta/tienda/organización con múltiples imágenes
 * 
 * @param {Array<string>} imageUrls - Array de URLs a invalidar
 * @returns {number} Cantidad de imágenes invalidadas
 */
export function invalidateImages(imageUrls) {
  if (!Array.isArray(imageUrls)) return 0;

  let count = 0;
  imageUrls.forEach((url) => {
    if (invalidateImage(url)) {
      count++;
    }
  });

  return count;
}

/**
 * Limpiar TODO el cache (uso interno para mantenimiento)
 * NUNCA se debe usar en endpoints normales
 */
export function clearAllCache() {
  contaboImageCache.flushAll();
  console.warn(
    `${LOG_COLORS.red}[CONTABO_IMAGE_CACHE] ⚠️ TODO el cache limpiado${LOG_COLORS.reset}`
  );
}

/**
 * Obtener estadísticas del cache
 * Útil para debugging y monitoreo
 * 
 * @returns {Object} Estadísticas
 */
export function getCacheStats() {
  const keys = contaboImageCache.keys();
  const stats = contaboImageCache.getStats();

  return {
    keys: keys.length,
    hits: stats.hits,
    misses: stats.misses,
    kicker: stats.kicker,
    hitRate: stats.hits / (stats.hits + stats.misses) || 0,
    totalSize: keys.reduce((sum, key) => {
      const buff = contaboImageCache.get(key);
      return sum + (buff ? buff.length : 0);
    }, 0),
  };
}

/**
 * Obtener tamaño total del cache en MB
 * 
 * @returns {number} Tamaño en MB
 */
export function getCacheSizeInMB() {
  const stats = getCacheStats();
  return (stats.totalSize / (1024 * 1024)).toFixed(2);
}

/**
 * Obtener la instancia del cache directamente (solo si se necesita)
 * 
 * @returns {NodeCache} Instancia de Node-Cache
 */
export function getCache() {
  return contaboImageCache;
}

// =========================================
// EXPORTACIÓN
// =========================================

export default {
  getCachedImage,
  setCachedImage,
  invalidateImage,
  invalidateImages,
  clearAllCache,
  getCacheStats,
  getCacheSizeInMB,
  getCache,
};
