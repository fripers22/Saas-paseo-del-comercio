/**
 * Use Case: Create Organization
 * 
 * Crea una nueva organización en el sistema.
 * 
 * @param {Object} data - Datos de la organización
 * @param {string} data.nombre - Nombre de la organización
 * @param {string} data.tipo - Tipo de organización
 * @param {string} data.descripcion - Descripción
 * @param {string} data.email_anfitrion - Email del anfitrión
 * @param {string} data.anfitrion_id - ID del usuario anfitrión
 * @param {Array} data.organizacion_redes_sociales - Redes sociales (opcional)
 * 
 * @returns {Promise<Object>} Organización creada
 * 
 * @module src/features/organization/application/use-cases/create-organization.use-case
 */

const API_BASE_URL = '/api/organizaciones';

export async function createOrganizationUseCase(data) {
  console.log('[USE-CASE] createOrganization: Iniciando con datos:', { 
    nombre: data.nombre, 
    tipo: data.tipo,
    anfitrion_id: data.anfitrion_id,
    tiene_redes_sociales: !!data.organizacion_redes_sociales
  });

  try {
    // Validar datos requeridos
    if (!data.anfitrion_id) {
      throw new Error('Se requiere el ID del anfitrión para crear la organización');
    }

    const organizationData = {
      nombre: data.nombre,
      tipo: data.tipo,
      descripcion: data.descripcion,
      email_anfitrion: data.email_anfitrion,
      anfitrion_id: data.anfitrion_id,
      organizacion_redes_sociales: data.organizacion_redes_sociales || null
    };

    console.log('[USE-CASE] createOrganization: Enviando POST a', API_BASE_URL);
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(organizationData)
    });

    console.log('[USE-CASE] createOrganization: Respuesta recibida', {
      status: response.status,
      statusText: response.statusText,
      contentType: response.headers.get('content-type'),
      ok: response.ok
    });

    // Verificar content-type
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('[USE-CASE] createOrganization: Content-Type incorrecto:', contentType);
      throw new Error('El servidor no respondió con JSON. Verifica que la API esté funcionando correctamente.');
    }

    if (!response.ok) {
      let errorMessage = 'Error al crear organización';
      try {
        const error = await response.json();
        errorMessage = error.message || errorMessage;
        console.log('[USE-CASE] createOrganization: Mensaje de error del servidor:', error);
      } catch {
        errorMessage = `Error ${response.status}: ${response.statusText}`;
        console.error('[USE-CASE] createOrganization: No pudo parsear el error JSON:', errorMessage);
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();
    console.log('[USE-CASE] createOrganization: Organización creada exitosamente:', { id: result.data?.id });

    if (!result.success) {
      throw new Error(result.message || 'Error al crear organización');
    }

    return result.data;
  } catch (error) {
    console.error('[USE-CASE] createOrganization: Error:', error);
    throw error;
  }
}

export default createOrganizationUseCase;
