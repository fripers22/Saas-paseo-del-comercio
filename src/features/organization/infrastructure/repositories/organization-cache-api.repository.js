import { invalidateOrganizacionesCache } from '../../../../../backend/node-cache/dataCache.js';

export function invalidateOrganizationsDataCache() {
  invalidateOrganizacionesCache();
}

export function invalidateOrganizationImageCache(urls = []) {
  // Image cache invalidation removed (Sprint 9)
}
