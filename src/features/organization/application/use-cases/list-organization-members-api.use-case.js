import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import { getOrganizationByIdRaw } from '../../infrastructure/repositories/organization-api-read.repository.js';
import {
  MAX_ORGANIZATION_MEMBERS,
  getOrganizationMembers
} from '../../infrastructure/repositories/organization-member-api.repository.js';

export async function listOrganizationMembersApiUseCase(method, query = {}, clerkUserId = null) {
  if (method !== 'GET') {
    return null;
  }

  const organizationId = parsePositiveInteger(query.id);

  if (!organizationId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'ID de organizacion requerido',
        message: 'Debe proporcionar el ID de la organizacion'
      }
    };
  }

  if (!clerkUserId) {
    return {
      status: 401,
      body: {
        success: false,
        error: 'No autorizado',
        message: 'Debe iniciar sesion para acceder a este recurso'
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
        message: `No existe una organizacion con ID ${organizationId}`
      }
    };
  }

  const members = await getOrganizationMembers(organizationId);

  return {
    status: 200,
    body: {
      success: true,
      count: members.length,
      data: members,
      message: 'Miembros obtenidos exitosamente',
      metadata: {
        organizacion_id: organizationId,
        organizacion_nombre: organization.nombre,
        total_miembros: members.length,
        max_miembros: MAX_ORGANIZATION_MEMBERS,
        timestamp: new Date().toISOString()
      }
    }
  };
}
