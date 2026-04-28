/**
 * Use Case: Invalidar caché de productos
 * 
 * Invalida el caché completo de productos para forzar recarga con datos frescos.
 * Usado cuando se navega a una categoría/plazoleta para asegurar que productos
 * eliminados no aparezcan.
 * 
 * @returns {Promise<{success: boolean, message?: string, error?: string}>}
 */
export async function invalidateProductsCacheUseCase() {
  try {
    const response = await fetch('/api/cardsproductos?invalidate=true', {
      method: 'POST'
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Error HTTP: ${response.status}`,
        status: response.status
      };
    }

    const data = await response.json();

    return {
      success: true,
      message: data.message || 'Caché invalidado correctamente',
      data
    };
  } catch (error) {
    console.error('❌ Error en invalidateProductsCacheUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al invalidar caché'
    };
  }
}
