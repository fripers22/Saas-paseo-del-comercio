/**
 * =========================================
 * CACHE DE IMÁGENES (SERVIDOR)
 * =========================================
 */

import NodeCache from 'node-cache';
import { STORAGE_PROVIDER, PROVIDER_CONFIGS } from '../../lib/storage/config.js';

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

function normalizeHost(value = '') {
  if (!value) return '';
  try {
    return new URL(value).hostname;
  } catch {
    return value.replace(/^https?:\/\//, '').split('/')[0];
  }
}

function readEnv(parts = []) {
  const key = parts.join('_');
  return process.env[key] || '';
}

function extractKeyFromUrl(url, bucketName, legacyBucketName) {
  try {
    const parsed = new URL(url);
    const pathParts = parsed.pathname.split('/').filter(Boolean);
    if (pathParts.length === 0) return null;

    if (bucketName && pathParts[0] === bucketName) {
      return pathParts.slice(1).join('/');
    }

    if (legacyBucketName && pathParts[0] === legacyBucketName) {
      return pathParts.slice(1).join('/');
    }

    if (pathParts[0].includes(':')) {
      return pathParts.slice(1).join('/');
    }

    return pathParts.join('/');
  } catch {
    return null;
  }
}

export function getCacheKeyFromUrl(imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string') return imageUrl;

  const trimmed = imageUrl.trim();
  if (!trimmed) return trimmed;

  if (trimmed.startsWith('r2-object:')) {
    return trimmed;
  }

  const isHttp = /^https?:\/\//i.test(trimmed);
  if (!isHttp) {
    return trimmed;
  }

  if (STORAGE_PROVIDER === 'cloudflare-r2') {
    const config = PROVIDER_CONFIGS['cloudflare-r2'] || {};
    const legacyBucketName = process.env.LEGACY_STORAGE_BUCKET || 'paseocomercio';
    const key = extractKeyFromUrl(trimmed, config.bucketName, legacyBucketName);
    if (key) {
      return `r2-object:${config.bucketName}/${key}`;
    }
  }

  try {
    const urlObj = new URL(trimmed);
    return `${urlObj.protocol}//${urlObj.hostname}${urlObj.pathname}`;
  } catch {
    return trimmed;
  }
}

export function getCachedImage(imageUrl) {
  if (!imageUrl) return null;

  const cacheKey = getCacheKeyFromUrl(imageUrl);
  const cached = imageStorageCache.get(cacheKey);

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
    const cacheKey = getCacheKeyFromUrl(imageUrl);
    imageStorageCache.set(cacheKey, imageBuffer);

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

  const cacheKey = getCacheKeyFromUrl(imageUrl);
  const deleted = imageStorageCache.del(cacheKey);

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
  getCacheKeyFromUrl,
  invalidateImage,
  invalidateImages,
  clearAllCache,
  getCacheStats,
  getCacheSizeInMB,
  getCache,
};
