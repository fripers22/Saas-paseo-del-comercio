import {
  getCachedPlazoletas,
  invalidatePlazoletasCache,
} from '../../../../../backend/node-cache/dataCache.js';

export async function getCachedPlazoletasData(fetcher) {
  return getCachedPlazoletas(fetcher);
}

export function invalidatePlazoletasDataCache() {
  invalidatePlazoletasCache();
}

export function invalidatePlazoletasImageCache(urls = []) {
  // Image cache invalidation removed (Sprint 9)
}
