/**
 * Use Case: Eliminar red social
 * 
 * Elimina una red social del sistema.
 * 
 * @param {number|string} id - ID de la red social a eliminar
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
 */
export async function deleteRedSocialUseCase(id) {
  try {
    if (!id) {
      return {
        success: false,
        error: 'ID de red social requerido'
      };
    }

    const response = await fetch(`/api/redes-sociales/delete/${id}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Error HTTP: ${response.status}`
      };
    }

    const result = await response.json();

    if (result.success) {
      return {
        success: true,
        data: result.data
      };
    } else {
      return {
        success: false,
        error: result.message || 'Error al eliminar red social'
      };
    }
  } catch (error) {
    console.error('❌ Error en deleteRedSocialUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al eliminar red social'
    };
  }
}
