/**
 * Use Case: Eliminar icono del storage
 * 
 * Elimina un archivo de imagen del storage configurado.
 * 
 * @param {string} url - URL de la imagen a eliminar
 * @returns {Promise<{success: boolean, error?: string}>}
 */
export async function deleteIconoUseCase(url) {
  try {
    if (!url) {
      return {
        success: false,
        error: 'URL de imagen requerida'
      };
    }

    const response = await fetch('/api/imagenes/delete', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Error HTTP: ${response.status}`
      };
    }

    const result = await response.json();

    if (result.success !== false) {
      return {
        success: true
      };
    } else {
      return {
        success: false,
        error: result.error || 'Error al eliminar imagen'
      };
    }
  } catch (error) {
    console.error('❌ Error en deleteIconoUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al eliminar imagen'
    };
  }
}
