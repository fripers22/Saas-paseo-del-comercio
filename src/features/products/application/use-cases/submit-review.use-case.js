/**
 * Use Case: Crear o actualizar una reseña de producto
 * 
 * @param {string} productId - ID del producto
 * @param {Object} reviewData - Datos de la reseña
 * @param {string} reviewData.clerk_user_id - ID del usuario
 * @param {string} reviewData.nombre_usuario - Nombre del usuario
 * @param {number} reviewData.calificacion - Calificación (1-5)
 * @param {string} reviewData.comentario - Comentario de la reseña
 * @param {Array<File>} reviewData.images - Archivos de imágenes
 * @param {Array<string>} reviewData.existing_images - URLs de imágenes existentes
 * @returns {Promise<{success: boolean, review?: Object, error?: string}>}
 */
export async function submitReviewUseCase(productId, reviewData) {
  if (!productId) {
    throw new Error('ID del producto es requerido');
  }

  if (!reviewData.clerk_user_id) {
    throw new Error('Usuario no autenticado');
  }

  if (!reviewData.calificacion || reviewData.calificacion < 1 || reviewData.calificacion > 5) {
    throw new Error('Calificación inválida (debe ser entre 1 y 5)');
  }

  if (!reviewData.comentario || reviewData.comentario.trim().length < 10) {
    throw new Error('El comentario debe tener al menos 10 caracteres');
  }

  try {
    // Crear FormData para enviar imágenes
    const formData = new FormData();
    formData.append('clerk_user_id', reviewData.clerk_user_id);
    formData.append('nombre_usuario', reviewData.nombre_usuario);
    formData.append('calificacion', reviewData.calificacion);
    formData.append('comentario', reviewData.comentario);
    
    // Enviar URLs de imágenes existentes que se mantienen
    if (reviewData.existing_images) {
      formData.append('existing_images', JSON.stringify(reviewData.existing_images));
    }

    // Agregar imágenes nuevas si existen
    if (reviewData.images && reviewData.images.length > 0) {
      reviewData.images.forEach((image) => {
        formData.append('images', image);
      });
    }

    const response = await fetch(`/api/products/${productId}/reviews`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || result.message || 'Error al enviar reseña',
        status: response.status
      };
    }

    return {
      success: true,
      review: result.review,
      message: result.message || 'Reseña enviada correctamente'
    };
  } catch (error) {
    console.error('❌ Error en submitReviewUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al enviar reseña',
      status: 500
    };
  }
}
