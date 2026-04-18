/**
 * Use Case: Obtener productos sugeridos relacionados
 * 
 * @param {string} productId - ID del producto
 * @returns {Promise<{success: boolean, suggestions: Array, error?: string}>}
 */
export async function getProductSuggestionsUseCase(productId) {
  if (!productId) {
    return {
      success: false,
      suggestions: [],
      error: 'ID del producto es requerido'
    };
  }

  try {
    const response = await fetch(`/api/products/${productId}/suggestions`);
    
    if (!response.ok) {
      console.error(`❌ Error HTTP ${response.status} al cargar sugerencias`);
      return {
        success: false,
        suggestions: [],
        error: `Error HTTP: ${response.status}`,
        status: response.status
      };
    }

    const data = await response.json();
    
    return {
      success: true,
      suggestions: data.suggestions || []
    };
  } catch (error) {
    console.error('❌ Error en getProductSuggestionsUseCase:', error);
    return {
      success: false,
      suggestions: [],
      error: error.message || 'Error al cargar productos sugeridos'
    };
  }
}
