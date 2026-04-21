import { invalidateProductDataCaches, invalidateProductImageCaches } from '../../infrastructure/repositories/product-api-cache.repository.js';
import { getProductImageUrls, getProductStoreId } from '../../infrastructure/repositories/product-api-read.repository.js';
import { deleteCompleteProductById } from '../../infrastructure/repositories/product-api-write.repository.js';

function isNotFoundError(error) {
  const message = String(error?.message || '').toLowerCase();
  return message.includes('no se encontró producto') || message.includes('no existe producto');
}

export async function deleteProductApiUseCase(productId) {
  const id = Number.parseInt(productId, 10);

  if (Number.isNaN(id) || id <= 0) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'ID de producto requerido'
      }
    };
  }

  const [storeId, imageUrls] = await Promise.all([
    getProductStoreId(id),
    getProductImageUrls(id)
  ]);

  try {
    const result = await deleteCompleteProductById(id);

    if (!result?.success) {
      return {
        status: 404,
        body: {
          success: false,
          error: 'Producto no encontrado'
        }
      };
    }

    invalidateProductDataCaches(storeId);
    invalidateProductImageCaches(imageUrls);

    return {
      status: 200,
      body: result
    };
  } catch (error) {
    if (isNotFoundError(error)) {
      return {
        status: 404,
        body: {
          success: false,
          error: 'Producto no encontrado'
        }
      };
    }

    throw error;
  }
}
