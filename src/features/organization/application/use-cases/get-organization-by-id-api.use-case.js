import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import { mapOrganizationByIdResponse } from '../services/organization-api-mapper.service.js';
import {
  getOrganizationByIdRaw,
  getOrganizationImages,
  getUserSummaryById
} from '../../infrastructure/repositories/organization-api-read.repository.js';

export async function getOrganizationByIdApiUseCase(query = {}) {
  const organizationId = parsePositiveInteger(query.id);

  if (!organizationId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'ID requerido',
        message: 'Se requiere el ID de la organizacion'
      }
    };
  }

  const organization = await getOrganizationByIdRaw(organizationId);

  if (!organization) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Organizacion no encontrada',
        message: `No se encontro la organizacion con ID: ${organizationId}`
      }
    };
  }

  const hostUserId = query.id_propietario || organization.anfitrion_id;
  const hostUser = await getUserSummaryById(hostUserId);
  const images = await getOrganizationImages(organizationId);

  const mappedOrganization = mapOrganizationByIdResponse(
    organization,
    images,
    hostUser?.nombre_completo || 'No especificado'
  );

  return {
    status: 200,
    body: {
      success: true,
      data: mappedOrganization,
      message: 'Organizacion obtenida exitosamente',
      metadata: {
        id: organizationId,
        timestamp: new Date().toISOString()
      }
    }
  };
}
