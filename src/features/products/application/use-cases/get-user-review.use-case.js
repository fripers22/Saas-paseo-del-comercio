/**
 * Use Case: Obtener la reseña de un usuario específico para un producto
 * 
 * @param {string} productId - ID del producto
 * @param {string} clerkUserId - ID del usuario en Clerk
 * @returns {Promise<{success: boolean, review?: Object, hasReviewed: boolean, error?: string}>}
 */
export async function getUserReviewUseCase(productId, clerkUserId) {
  if (!productId) {
    return {
      success: false,
      hasReviewed: false,
      error: 'ID del producto es requerido'
    };
  }

  if (!clerkUserId) {
    return {
      success: false,
      hasReviewed: false,
      error: 'ID del usuario es requerido'
    };
  }

  try {
    const response = await fetch(`/api/products/${productId}/reviews?user_clerk_id=${clerkUserId}`);
    
    if (!response.ok) {
      return {
        success: false,
        hasReviewed: false,
        error: `Error HTTP: ${response.status}`,
        status: response.status
      };
    }

    const data = await response.json();
    
    return {
      success: true,
      hasReviewed: !!data.review,
      review: data.review || null
    };
  } catch (error) {
    console.error('❌ Error en getUserReviewUseCase:', error);
    return {
      success: false,
      hasReviewed: false,
      error: error.message || 'Error al cargar reseña del usuario'
    };
  }
}
