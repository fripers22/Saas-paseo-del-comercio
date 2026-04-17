/**
 * Use Case: Búsqueda Avanzada
 * 
 * Realiza búsqueda de productos y tiendas según query del usuario.
 * 
 * @param {Object} params - Parámetros de búsqueda
 * @param {string} params.query - Término de búsqueda
 * @param {string} [params.searchType='all'] - Tipo: 'products', 'stores', 'all'
 * @param {number} [params.limit=100] - Límite de resultados
 * @param {number} [params.offset=0] - Offset para paginación
 * @returns {Promise<{success: boolean, products?: Array, stores?: Array, error?: string}>}
 */
export async function searchUseCase(params) {
  try {
    const { query, searchType = 'all', limit = 100, offset = 0 } = params;

    if (!query || query.trim().length < 2) {
      return {
        success: false,
        error: 'La búsqueda debe tener al menos 2 caracteres'
      };
    }

    const response = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: query.trim(),
        searchType,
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
        products: result.products || [],
        stores: result.stores || []
      };
    } else {
      return {
        success: false,
        error: result.message || 'Error en la búsqueda'
      };
    }
  } catch (error) {
    console.error('❌ Error en searchUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al realizar búsqueda'
    };
  }
}
