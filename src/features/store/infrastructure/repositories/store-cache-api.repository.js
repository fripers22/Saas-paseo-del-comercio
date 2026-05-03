import {
  getCachedStore,
  invalidateStoreCache,
  invalidateStoreProductsCache
} from '../../../../../backend/node-cache/dataCache.js';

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
  // Image cache invalidation removed (Sprint 9)
  return 0;
}
