import { deleteProductApiUseCase } from './delete-product-api.use-case.js';
import { getProductByIdApiUseCase } from './get-product-by-id-api.use-case.js';
import { updateProductApiUseCase } from './update-product-api.use-case.js';

export async function handleProductByIdApiUseCase(method, productId, payload) {
  if (method === 'GET') {
    return getProductByIdApiUseCase(productId);
  }

  if (method === 'PUT') {
    return updateProductApiUseCase(productId, payload);
  }

  if (method === 'DELETE') {
    return deleteProductApiUseCase(productId);
  }

  return {
    status: 405,
    body: {
      error: 'Método no permitido'
    }
  };
}
