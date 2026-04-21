import {
  invalidateAllProductsCache,
  invalidateStoreProductsCache
} from '../../../../../backend/node-cache/dataCache.js';
import { invalidateImages } from '../../../../../backend/cache/imageStorageCache.js';

export function invalidateProductDataCaches(storeId) {
  if (storeId) {
    invalidateStoreProductsCache(storeId);
  }

  invalidateAllProductsCache();
}

export function invalidateProductImageCaches(imageUrls = []) {
  const uniqueUrls = [...new Set((imageUrls || []).filter(Boolean))];
  if (uniqueUrls.length === 0) return;
  invalidateImages(uniqueUrls);
}
