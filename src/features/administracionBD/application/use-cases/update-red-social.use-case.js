/**
 * Use Case: Actualizar red social
 * 
 * Actualiza una red social existente.
 * 
 * @param {number|string} id - ID de la red social
 * @param {Object} data - Datos a actualizar
 * @param {string} data.nombre - Nombre de la red social
 * @param {string} data.linkRed - URL de la red social
 * @param {string} [data.urlIcono] - URL del icono
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
 */
export async function updateRedSocialUseCase(id, data) {
  try {
    if (!id) {
      return {
        success: false,
        error: 'ID de red social requerido'
      };
    }

    if (!data.nombre || !data.linkRed) {
      return {
        success: false,
        error: 'Nombre y link son requeridos'
      };
    }

    const response = await fetch(`/api/redes-sociales/update/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nombre: data.nombre,
        linkRed: data.linkRed,
        urlIcono: data.urlIcono || null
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
        data: result.data
      };
    } else {
      return {
        success: false,
        error: result.message || 'Error al actualizar red social'
      };
    }
  } catch (error) {
    console.error('❌ Error en updateRedSocialUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al actualizar red social'
    };
  }
}
