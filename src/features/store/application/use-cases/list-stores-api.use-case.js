import {
  findCategoryIdByName,
  getPublishedStoreIdsByCategory,
  getStoresForList
} from '../../infrastructure/repositories/store-read-api.repository.js';
import { mapStoreListItem } from '../services/store-api-mapper.service.js';

const SAFE_LIMIT = 50;

function toPositiveInteger(value, defaultValue = null) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return defaultValue;
  return parsed;
}

export async function listStoresApiUseCase(filters = {}) {
  const ownerId = filters.ownerId || null;
  const categoryName = filters.categoryName || null;
  const searchTerm = filters.searchTerm || null;
  const onlyFeatured = String(filters.onlyFeatured || '').toLowerCase() === 'true';
  const limit = Math.min(toPositiveInteger(filters.limit, SAFE_LIMIT), SAFE_LIMIT);

  let filteredStoreIds = null;

  if (categoryName) {
    const categoryId = await findCategoryIdByName(categoryName);
    if (!categoryId) {
      return {
        success: true,
        stores: [],
        tiendas: [],
        count: 0,
        debug: { categoryName, categoryId: null }
      };
    }

    filteredStoreIds = await getPublishedStoreIdsByCategory(categoryId);
  }

  if (onlyFeatured) {
    const featuredIds = await getPublishedStoreIdsByCategory(null);
    if (filteredStoreIds === null) {
      filteredStoreIds = featuredIds;
    } else {
      filteredStoreIds = filteredStoreIds.filter((id) => featuredIds.includes(id));
    }
  }

  const stores = await getStoresForList({
    ownerId,
    searchTerm,
    storeIds: filteredStoreIds,
    limit
  });

  const mappedStores = stores.map(mapStoreListItem);

  return {
    success: true,
    stores: mappedStores,
    tiendas: mappedStores,
    count: mappedStores.length,
    debug: {
      categoryName,
      hasFilters: Boolean(categoryName || searchTerm || onlyFeatured || ownerId)
    }
  };
}
