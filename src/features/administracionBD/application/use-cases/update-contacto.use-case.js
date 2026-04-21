/**
 * Use Case: Actualizar contacto de empresa
 * 
 * Actualiza un contacto empresarial existente.
 * 
 * @param {number|string} id - ID del contacto
 * @param {Object} data - Datos a actualizar
 * @param {string} data.nombre - Nombre/tipo del contacto
 * @param {string} data.valor - Valor del contacto
 * @param {string} [data.urlIcono] - URL del icono o emoji
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
 */
export async function updateContactoUseCase(id, data) {
  try {
    if (!id) {
      return {
        success: false,
        error: 'ID de contacto requerido'
      };
    }

    if (!data.nombre || !data.valor) {
      return {
        success: false,
        error: 'Nombre y valor son requeridos'
      };
    }

    const response = await fetch(`/api/contactos-empresa/update/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nombre: data.nombre,
        valor: data.valor,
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
        error: result.message || 'Error al actualizar contacto'
      };
    }
  } catch (error) {
    console.error('❌ Error en updateContactoUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al actualizar contacto'
    };
  }
}
