/**
 * Use Case: Crear red social
 * 
 * Crea una nueva red social en el sistema.
 * 
 * @param {Object} data - Datos de la red social
 * @param {string} data.nombre - Nombre de la red social
 * @param {string} data.linkRed - URL de la red social
 * @param {string} [data.urlIcono] - URL del icono (opcional)
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
 */
export async function createRedSocialUseCase(data) {
  try {
    if (!data.nombre || !data.linkRed) {
      return {
        success: false,
        error: 'Nombre y link son requeridos'
      };
    }

    const response = await fetch('/api/redes-sociales/create', {
      method: 'POST',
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
        error: result.message || 'Error al crear red social'
      };
    }
  } catch (error) {
    console.error('❌ Error en createRedSocialUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al crear red social'
    };
  }
}
