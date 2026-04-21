/**
 * Use Case: Eliminar contacto de empresa
 * 
 * Elimina un contacto empresarial del sistema.
 * 
 * @param {number|string} id - ID del contacto a eliminar
 * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
 */
export async function deleteContactoUseCase(id) {
  try {
    if (!id) {
      return {
        success: false,
        error: 'ID de contacto requerido'
      };
    }

    const response = await fetch(`/api/contactos-empresa/delete/${id}`, {
      method: 'DELETE'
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
        error: result.message || 'Error al eliminar contacto'
      };
    }
  } catch (error) {
    console.error('❌ Error en deleteContactoUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al eliminar contacto'
    };
  }
}
