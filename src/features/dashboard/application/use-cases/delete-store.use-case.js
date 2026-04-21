/**
 * Use Case: Eliminar tienda (soft delete)
 * 
 * @param {string} storeId - ID de la tienda
 * @param {string} userId - ID del usuario (para autorización)
 * @returns {Promise<{success: boolean, message?: string, error?: string}>}
 */
export async function deleteStoreUseCase(storeId, userId) {
  if (!storeId) {
    return {
      success: false,
      error: 'ID de la tienda es requerido'
    };
  }

  if (!userId) {
    return {
      success: false,
      error: 'Usuario no autenticado'
    };
  }

  try {
    const response = await fetch(`/api/tiendas/${storeId}/delete`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Error al eliminar la tienda',
        status: response.status
      };
    }

    return {
      success: true,
      message: data.message || 'Tienda eliminada correctamente'
    };
  } catch (error) {
    console.error('❌ Error en deleteStoreUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al conectar con el servidor',
      status: 500
    };
  }
}
