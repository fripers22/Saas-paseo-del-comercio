import {
  getCachedPlazoletas,
  invalidatePlazoletasCache,
} from '../../../../../backend/node-cache/dataCache.js';
import { invalidateImages } from '../../../../../backend/cache/imageStorageCache.js';

export async function getCachedPlazoletasData(fetcher) {
  return getCachedPlazoletas(fetcher);
}

export function invalidatePlazoletasDataCache() {
  invalidatePlazoletasCache();
}

export function invalidatePlazoletasImageCache(urls = []) {
  const uniqueUrls = Array.from(new Set((urls || []).filter(Boolean)));
  if (uniqueUrls.length === 0) return;
  invalidateImages(uniqueUrls);
}
