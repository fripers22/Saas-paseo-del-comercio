import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import { getOrganizationByIdRaw } from '../../infrastructure/repositories/organization-api-read.repository.js';
import { getOrganizationMember } from '../../infrastructure/repositories/organization-member-api.repository.js';

export async function getOrganizationMemberApiUseCase(method, query = {}) {
  if (method !== 'GET') {
    return null;
  }

  const organizationId = parsePositiveInteger(query.id);
  const memberId = parsePositiveInteger(query.memberId);

  if (!organizationId || !memberId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'IDs requeridos',
        message: 'Debe proporcionar el ID de la organizacion y del miembro'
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

  const member = await getOrganizationMember(memberId);

  if (!member) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Miembro no encontrado',
        message: `No existe un miembro con ID ${memberId}`
      }
    };
  }

  if (String(member.organizacion_id) !== String(organizationId)) {
    return {
      status: 403,
      body: {
        success: false,
        error: 'Miembro no pertenece a esta organizacion',
        message: 'El miembro no pertenece a la organizacion especificada'
      }
    };
  }

  return {
    status: 200,
    body: {
      success: true,
      data: member,
      message: 'Miembro obtenido exitosamente'
    }
  };
}
