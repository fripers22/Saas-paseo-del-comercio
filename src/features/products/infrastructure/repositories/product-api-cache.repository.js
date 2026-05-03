import {
  invalidateAllProductsCache,
  invalidateStoreProductsCache
} from '../../../../../backend/node-cache/dataCache.js';

export function invalidateProductDataCaches(storeId) {
  if (storeId) {
    invalidateStoreProductsCache(storeId);
  }

  invalidateAllProductsCache();
}

export function invalidateProductImageCaches(imageUrls = []) {
  // Image cache invalidation removed (Sprint 9)
}
