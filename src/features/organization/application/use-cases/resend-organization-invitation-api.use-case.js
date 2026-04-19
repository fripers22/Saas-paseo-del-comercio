import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import { getOrganizationByIdRaw } from '../../infrastructure/repositories/organization-api-read.repository.js';
import {
  getAuthenticatedUserByClerkId,
  getOrganizationMemberRecord,
  updateOrganizationMemberInvitationToPending,
  MEMBER_STATUS
} from '../../infrastructure/repositories/organization-member-api.repository.js';
import { createOrganizationInvitationNotification } from '../../infrastructure/repositories/organization-notification-api.repository.js';

export async function resendOrganizationInvitationApiUseCase(method, query = {}, clerkUserId = null) {
  if (method !== 'POST') {
    return {
      status: 405,
      body: {
        success: false,
        error: 'Metodo no permitido'
      }
    };
  }

  if (!clerkUserId) {
    return {
      status: 401,
      body: {
        success: false,
        error: 'No autenticado'
      }
    };
  }

  const organizationId = parsePositiveInteger(query.id);
  const memberId = parsePositiveInteger(query.memberId);

  if (!organizationId || !memberId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Parametros incompletos'
      }
    };
  }

  const authenticatedUser = await getAuthenticatedUserByClerkId(clerkUserId);
  if (!authenticatedUser) {
    return {
      status: 401,
      body: {
        success: false,
        error: 'Usuario no encontrado'
      }
    };
  }

  const organization = await getOrganizationByIdRaw(organizationId);
  if (!organization) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Organizacion no encontrada'
      }
    };
  }

  if (organization.anfitrion_id !== authenticatedUser.id) {
    return {
      status: 403,
      body: {
        success: false,
        error: 'No tienes permisos para reenviar invitaciones en esta organizacion'
      }
    };
  }

  const memberRecord = await getOrganizationMemberRecord(organizationId, memberId);
  if (!memberRecord) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Miembro no encontrado'
      }
    };
  }

  if (memberRecord.estado !== MEMBER_STATUS.RECHAZADO) {
    return {
      status: 400,
      body: {
        success: false,
        error: `No se puede reenviar la invitacion. Estado actual: ${memberRecord.estado}`
      }
    };
  }

  const updatedMember = await updateOrganizationMemberInvitationToPending(memberId);

  try {
    await createOrganizationInvitationNotification({
      remitenteId: authenticatedUser.id,
      destinatarioId: memberRecord.usuario_id,
      organizacionNombre: organization.nombre,
      organizacionId: organizationId,
      miembroId: memberRecord.id
    });
  } catch {
    // No se bloquea el reenvio por errores de notificacion.
  }

  return {
    status: 200,
    body: {
      success: true,
      message: 'Invitacion reenviada exitosamente',
      data: updatedMember
    }
  };
}
