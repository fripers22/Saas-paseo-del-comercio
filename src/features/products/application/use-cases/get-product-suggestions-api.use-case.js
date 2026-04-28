import { mapSuggestionCard } from '../services/product-api-mapper.service.js';
import { buildRankedSuggestions } from '../services/product-suggestions-score.service.js';
import {
  getCurrentProductForSuggestions,
  getSameCategorySuggestionProducts,
  getSameStoreSuggestionProducts,
  getTrendingSuggestionProducts
} from '../../infrastructure/repositories/product-suggestions-api.repository.js';

export async function getProductSuggestionsApiUseCase(productId) {
  const id = Number.parseInt(productId, 10);

  if (Number.isNaN(id) || id <= 0) {
    return {
      status: 400,
      body: {
        error: 'ID de producto requerido'
      }
    };
  }

  const currentProduct = await getCurrentProductForSuggestions(id);

  if (!currentProduct) {
    return {
      status: 404,
      body: {
        error: 'Producto no encontrado'
      }
    };
  }

  const currentTags = (currentProduct.etiqueta_producto || []).map((tag) =>
    String(tag?.nombre || '').toLowerCase()
  );

  const [sameCategoryProducts, sameStoreProducts, trendingProducts] = await Promise.all([
    getSameCategorySuggestionProducts(id, currentProduct.categoria_id),
    getSameStoreSuggestionProducts(id, currentProduct.tienda_id),
    getTrendingSuggestionProducts(id, currentProduct.categoria_id)
  ]);

  const { rankedProducts, totalCandidates } = buildRankedSuggestions(
    currentProduct,
    currentTags,
    sameCategoryProducts,
    sameStoreProducts,
    trendingProducts
  );

  return {
    status: 200,
    body: {
      suggestions: rankedProducts.map(mapSuggestionCard),
      metadata: {
        currentProductId: String(productId),
        totalCandidates,
        distribution: {
          sameCategory: sameCategoryProducts.length,
          sameStore: sameStoreProducts.length,
          trending: trendingProducts.length
        }
      }
    }
  };
}
