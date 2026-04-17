/**
 * Use Case: Obtener todas las redes sociales
 * 
 * Obtiene la lista completa de redes sociales registradas.
 * 
 * @returns {Promise<{success: boolean, data?: Array, error?: string}>}
 */
export async function getAllRedesSocialesUseCase() {
  try {
    const response = await fetch('/api/redes-sociales/get-all');
    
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
        data: result.data || []
      };
    } else {
      return {
        success: false,
        error: result.message || 'Error al obtener redes sociales'
      };
    }
  } catch (error) {
    console.error('❌ Error en getAllRedesSocialesUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al obtener redes sociales'
    };
  }
}
