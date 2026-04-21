import { invalidateProductDataCaches, invalidateProductImageCaches } from '../../infrastructure/repositories/product-api-cache.repository.js';
import { getProductImageUrls, getProductStoreId } from '../../infrastructure/repositories/product-api-read.repository.js';
import { updateCompleteProductById } from '../../infrastructure/repositories/product-api-write.repository.js';

function collectUpdatedImageUrls(updatedProduct) {
  if (!updatedProduct?.images || !Array.isArray(updatedProduct.images)) return [];

  return updatedProduct.images.flatMap((image) => [
    image?.url_imagen,
    image?.url_thumb,
    image?.url_medium,
    image?.url_large,
    image?.url
  ]).filter(Boolean);
}

function isNotFoundError(error) {
  const message = String(error?.message || '').toLowerCase();
  return message.includes('no se encontró producto') || message.includes('no existe producto');
}

export async function updateProductApiUseCase(productId, payload) {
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

  const [storeId, previousImageUrls] = await Promise.all([
    getProductStoreId(id),
    getProductImageUrls(id)
  ]);

  try {
    const updatedProduct = await updateCompleteProductById(id, payload);

    if (!updatedProduct) {
      return {
        status: 404,
        body: {
          success: false,
          error: 'Producto no encontrado'
        }
      };
    }

    invalidateProductDataCaches(storeId || updatedProduct.storeId || updatedProduct.tienda_id);
    invalidateProductImageCaches([...previousImageUrls, ...collectUpdatedImageUrls(updatedProduct)]);

    return {
      status: 200,
      body: {
        success: true,
        product: updatedProduct
      }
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
