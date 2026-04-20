import { getCompleteProductById } from '../../infrastructure/repositories/product-api-write.repository.js';

export async function getProductByIdApiUseCase(productId) {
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

  const product = await getCompleteProductById(id);

  if (!product) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Producto no encontrado'
      }
    };
  }

  return {
    status: 200,
    body: {
      success: true,
      product
    }
  };
}
