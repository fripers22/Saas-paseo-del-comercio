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

import logger from '@/lib/logger';

const API_BASE_URL = '/api/organizaciones';
const log = logger.child('organization:create');

export async function createOrganizationUseCase(data) {
  log.info('createOrganization: inicio', {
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

    log.info('createOrganization: enviando POST', { endpoint: API_BASE_URL });
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(organizationData)
    });

    log.info('createOrganization: respuesta recibida', {
      status: response.status,
      statusText: response.statusText,
      contentType: response.headers.get('content-type'),
      ok: response.ok
    });

    // Verificar content-type
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      log.error('createOrganization: content-type incorrecto', { contentType });
      throw new Error('El servidor no respondió con JSON. Verifica que la API esté funcionando correctamente.');
    }

    if (!response.ok) {
      let errorMessage = 'Error al crear organización';
      try {
        const error = await response.json();
        errorMessage = error.message || errorMessage;
        log.warn('createOrganization: error del servidor', { error });
      } catch {
        errorMessage = `Error ${response.status}: ${response.statusText}`;
        log.error('createOrganization: no pudo parsear error JSON', { errorMessage });
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();
    log.info('createOrganization: organizacion creada', { id: result.data?.id });

    if (!result.success) {
      throw new Error(result.message || 'Error al crear organización');
    }

    return result.data;
  } catch (error) {
    log.error('createOrganization: error', error);
    throw error;
  }
}

export default createOrganizationUseCase;
