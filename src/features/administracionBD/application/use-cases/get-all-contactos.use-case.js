/**
 * Use Case: Obtener todos los contactos de empresa
 * 
 * Obtiene la lista completa de contactos empresariales registrados.
 * 
 * @returns {Promise<{success: boolean, data?: Array, error?: string}>}
 */
export async function getAllContactosUseCase() {
  try {
    const response = await fetch('/api/contactos-empresa/get-all');
    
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
        error: result.message || 'Error al obtener contactos'
      };
    }
  } catch (error) {
    console.error('❌ Error en getAllContactosUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al obtener contactos'
    };
  }
}
