/**
 * Use Case: Upload Organization Logo
 * 
 * Sube el logo de una organización al servidor.
 * 
 * @param {number|string} organizationId - ID de la organización
 * @param {File|string} file - Archivo de imagen o base64
 * @param {string} alt - Texto alternativo para la imagen (opcional)
 * 
 * @returns {Promise<Object>} Datos de la imagen subida
 * 
 * @module src/features/organization/application/use-cases/upload-organization-logo.use-case
 */

const API_BASE_URL = '/api/organizaciones';

export async function uploadOrganizationLogoUseCase(organizationId, file, alt = 'Logo de organización') {
  try {
    // Validar que tenemos un ID de organización
    if (!organizationId) {
      throw new Error('Se requiere el ID de la organización para subir el logo');
    }

    // Convertir a número si es necesario
    const orgId = typeof organizationId === 'string' ? parseInt(organizationId, 10) : organizationId;
    
    if (isNaN(orgId)) {
      throw new Error('ID de organización inválido');
    }

    // Crear FormData para enviar el archivo
    const formData = new FormData();
    
    // Si es base64, convertir a Blob
    if (typeof file === 'string' && file.startsWith('data:image')) {
      const blob = await fetch(file).then(r => r.blob());
      formData.append('imagen', blob, 'logo.png');
    } else {
      formData.append('imagen', file);
    }
    
    formData.append('tipo_imagen', 'logo');
    formData.append('alt', alt);

    const apiUrl = `${API_BASE_URL}/${orgId}/imagenes`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      body: formData
    });

    // Verificar que la respuesta sea JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('El servidor no respondió con JSON al subir la imagen. Verifica que la API esté funcionando correctamente.');
    }

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Error al subir logo');
    }
    
    return result.data;
  } catch (error) {
    console.error('[USE-CASE] uploadOrganizationLogo: Error:', error);
    throw error;
  }
}

export default uploadOrganizationLogoUseCase;
