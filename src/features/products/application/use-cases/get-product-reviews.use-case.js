/**
 * Use Case: Obtener todas las reseñas de un producto
 * 
 * @param {string} productId - ID del producto
 * @returns {Promise<{success: boolean, reviews: Array, error?: string}>}
 */
export async function getProductReviewsUseCase(productId) {
  if (!productId) {
    return {
      success: false,
      reviews: [],
      error: 'ID del producto es requerido'
    };
  }

  try {
    const response = await fetch(`/api/products/${productId}/reviews`);
    
    if (!response.ok) {
      return {
        success: false,
        reviews: [],
        error: `Error HTTP: ${response.status}`,
        status: response.status
      };
    }

    const data = await response.json();
    
    return {
      success: true,
      reviews: data.reviews || [],
      stats: data.stats || null
    };
  } catch (error) {
    console.error('❌ Error en getProductReviewsUseCase:', error);
    return {
      success: false,
      reviews: [],
      error: error.message || 'Error al cargar reseñas'
    };
  }
}
