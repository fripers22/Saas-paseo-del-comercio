import {
  findActiveCategoryIdByName,
  getProductCards
} from '../../infrastructure/repositories/product-api-read.repository.js';
import { mapProductCard } from '../services/product-api-mapper.service.js';

const DEFAULT_STATUS = 'publicado';
const DEFAULT_LIMIT = 500;
const DEFAULT_OFFSET = 0;

function toPositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 0) return fallback;
  return parsed;
}

async function resolveCategoryId(category) {
  if (!category) return null;

  const numericId = Number.parseInt(category, 10);
  if (!Number.isNaN(numericId)) {
    return numericId;
  }

  return findActiveCategoryIdByName(String(category));
}

export async function listProductsApiUseCase(payload = {}) {
  const categoryId = await resolveCategoryId(payload.category);
  const storeId = payload.storeId ? Number.parseInt(payload.storeId, 10) : null;
  const status = payload.status || DEFAULT_STATUS;
  const limit = toPositiveInteger(payload.limit, DEFAULT_LIMIT);
  const offset = toPositiveInteger(payload.offset, DEFAULT_OFFSET);

  const products = await getProductCards({
    categoryId,
    storeId,
    status,
    limit,
    offset
  });

  const mappedProducts = products.map(mapProductCard);

  return {
    status: 200,
    body: {
      success: true,
      products: mappedProducts,
      total: mappedProducts.length
    }
  };
}
