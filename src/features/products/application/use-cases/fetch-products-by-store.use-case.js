/**
 * Fetch Products by Store Use Case
 */

export async function fetchProductsByStoreUseCase(storeId, productRepository) {
  try {
    if (!storeId) {
      return {
        success: false,
        error: 'Store ID requerido',
        products: []
      };
    }

    const products = await productRepository.getByStoreId(storeId);

    return {
      success: true,
      products: products || [],
      message: 'Productos obtenidos'
    };
  } catch (error) {
    console.error('❌ Error en fetchProductsByStoreUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al obtener productos',
      products: []
    };
  }
}

export default fetchProductsByStoreUseCase;
