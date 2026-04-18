/**
 * Use Case: Subir icono
 * 
 * Sube un archivo de imagen al storage configurado.
 * 
 * @param {File} file - Archivo de imagen
 * @param {string} folder - Carpeta destino en storage
 * @param {Object} [metadata] - Metadatos opcionales
 * @returns {Promise<{success: boolean, url?: string, error?: string}>}
 */
export async function uploadIconoUseCase(file, folder = 'redes-sociales/iconos', metadata = {}) {
  try {
    if (!file) {
      return {
        success: false,
        error: 'Archivo requerido'
      };
    }

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      return {
        success: false,
        error: 'Solo se permiten imágenes (JPG, PNG, WEBP, SVG)'
      };
    }

    // Validar tamaño (2MB máximo)
    if (file.size > 2 * 1024 * 1024) {
      return {
        success: false,
        error: 'La imagen no debe superar 2MB'
      };
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    formData.append('metadata', JSON.stringify(metadata));

    const response = await fetch('/api/imagenes/upload', {
      method: 'POST',
      body: formData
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
        url: result.url || result.storage?.url || null
      };
    } else {
      return {
        success: false,
        error: result.error || 'Error al subir imagen'
      };
    }
  } catch (error) {
    console.error('❌ Error en uploadIconoUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al subir imagen'
    };
  }
}
