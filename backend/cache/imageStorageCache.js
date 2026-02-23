/**
 * =========================================
 * CACHE DE IMÁGENES (SERVIDOR)
 * =========================================
 */

import NodeCache from 'node-cache';

const CACHE_CONFIG = {
  stdTTL: 14400,
  checkperiod: 1800,
  useClones: false,
  maxKeys: 2000,
};

const imageStorageCache = new NodeCache(CACHE_CONFIG);

const LOG_COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
};

export function getCachedImage(imageUrl) {
  if (!imageUrl) return null;

  const cached = imageStorageCache.get(imageUrl);

  if (cached) {
    console.log(
      `${LOG_COLORS.yellow}[IMAGE_STORAGE_CACHE] HIT para imagen (${cached.length} bytes)${LOG_COLORS.reset}`
    );
    return cached;
  }

  return null;
}

export function setCachedImage(imageUrl, imageBuffer) {
  if (!imageUrl || !imageBuffer) return false;

  try {
    imageStorageCache.set(imageUrl, imageBuffer);

    console.log(
      `${LOG_COLORS.green}[IMAGE_STORAGE_CACHE] Guardado: ${imageUrl.substring(0, 60)}... (${imageBuffer.length} bytes)${LOG_COLORS.reset}`
    );

    return true;
  } catch (error) {
    console.error(`${LOG_COLORS.red}[IMAGE_STORAGE_CACHE] Error guardando:${LOG_COLORS.reset}`, error.message);
    return false;
  }
}

export function invalidateImage(imageUrl) {
  if (!imageUrl) return false;

  const deleted = imageStorageCache.del(imageUrl);

  if (deleted > 0) {
    console.log(
      `${LOG_COLORS.yellow}[IMAGE_STORAGE_CACHE] ✓ Invalidado: ${imageUrl.substring(0, 60)}...${LOG_COLORS.reset}`
    );
    return true;
  }

  return false;
}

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

export function clearAllCache() {
  imageStorageCache.flushAll();
  console.warn(
    `${LOG_COLORS.red}[IMAGE_STORAGE_CACHE] ⚠️ TODO el cache limpiado${LOG_COLORS.reset}`
  );
}

export function getCacheStats() {
  const keys = imageStorageCache.keys();
  const stats = imageStorageCache.getStats();

  return {
    keys: keys.length,
    hits: stats.hits,
    misses: stats.misses,
    kicker: stats.kicker,
    hitRate: stats.hits / (stats.hits + stats.misses) || 0,
    totalSize: keys.reduce((sum, key) => {
      const buff = imageStorageCache.get(key);
      return sum + (buff ? buff.length : 0);
    }, 0),
  };
}

export function getCacheSizeInMB() {
  const stats = getCacheStats();
  return (stats.totalSize / (1024 * 1024)).toFixed(2);
}

export function getCache() {
  return imageStorageCache;
}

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
