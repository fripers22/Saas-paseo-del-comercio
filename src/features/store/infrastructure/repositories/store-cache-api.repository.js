import {
  getCachedStore,
  invalidateStoreCache,
  invalidateStoreProductsCache
} from '../../../../../backend/node-cache/dataCache.js';
import { invalidateImages } from '../../../../../backend/cache/imageStorageCache.js';

export async function getCachedStoreData(storeId, fetchFunction) {
  return getCachedStore(storeId, fetchFunction);
}

export function invalidateStoreCacheOnly(storeId) {
  return invalidateStoreCache(storeId);
}

export function invalidateStoreDataCaches(storeId) {
  invalidateStoreCache(storeId);
  invalidateStoreProductsCache(storeId);
}

export function invalidateStoreImageCaches(imageUrls = []) {
  if (!Array.isArray(imageUrls) || imageUrls.length === 0) return 0;
  return invalidateImages(imageUrls.filter(Boolean));
}
