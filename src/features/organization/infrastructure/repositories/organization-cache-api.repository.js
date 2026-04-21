import { invalidateImages } from '../../../../../backend/cache/imageStorageCache.js';
import { invalidateOrganizacionesCache } from '../../../../../backend/node-cache/dataCache.js';

export function invalidateOrganizationsDataCache() {
  invalidateOrganizacionesCache();
}

export function invalidateOrganizationImageCache(urls = []) {
  const validUrls = urls.filter(Boolean);
  if (validUrls.length === 0) return;

  invalidateImages(validUrls);
}
