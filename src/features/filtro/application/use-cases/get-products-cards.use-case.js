/**
 * Use Case: Obtener Productos (Cards)
 * 
 * Obtiene lista paginada de productos para mostrar en tarjetas.
 * 
 * @param {Object} params - Parámetros de consulta
 * @param {number} [params.limit=1000] - Límite de resultados
 * @param {number} [params.offset=0] - Offset para paginación
 * @returns {Promise<{success: boolean, products?: Array, error?: string}>}
 */
export async function getProductsCardsUseCase(params = {}) {
  try {
    const { limit = 1000, offset = 0 } = params;

    const response = await fetch('/api/cardsproductos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        limit,
        offset
      })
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
        products: result.data || result.products || []
      };
    } else {
      return {
        success: false,
        error: result.message || 'Error al cargar productos'
      };
    }
  } catch (error) {
    console.error('❌ Error en getProductsCardsUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al cargar productos'
    };
  }
}
