import { getProductReviewsApiUseCase } from './get-product-reviews-api.use-case.js';
import { upsertProductReviewApiUseCase } from './upsert-product-review-api.use-case.js';

export async function handleProductReviewsApiUseCase(method, productId, req, userClerkId = null) {
  if (method === 'GET') {
    return getProductReviewsApiUseCase(productId, userClerkId);
  }

  if (method === 'POST') {
    return upsertProductReviewApiUseCase(productId, req);
  }

  return {
    status: 405,
    body: {
      error: 'Método no permitido'
    }
  };
}
