import {
  getPublishedProductsForSearch,
  getStoresForSearch
} from '../../infrastructure/repositories/search.repository.js';
import { buildProductSearchResults } from '../services/search-products.service.js';
import { buildStoreSearchResults } from '../services/search-stores.service.js';

function parsePositiveNumber(value, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return parsed;
}

export async function searchApiUseCase({ query, searchType = 'all', limit = 50, offset = 0 }) {
  const cleanQuery = String(query || '').trim();
  const selectedSearchType = String(searchType || 'all');
  const safeLimit = Math.max(1, parsePositiveNumber(limit, 50));
  const safeOffset = Math.max(0, parsePositiveNumber(offset, 0));

  const results = {
    products: [],
    stores: [],
    total: 0
  };

  if (selectedSearchType === 'all' || selectedSearchType === 'products') {
    const products = await getPublishedProductsForSearch();
    results.products = buildProductSearchResults(products, cleanQuery, safeLimit, safeOffset);
  }

  if (selectedSearchType === 'all' || selectedSearchType === 'stores') {
    const stores = await getStoresForSearch();
    results.stores = buildStoreSearchResults(stores, cleanQuery, safeLimit, safeOffset);
  }

  results.total = results.products.length + results.stores.length;

  return {
    query: cleanQuery,
    ...results
  };
}
