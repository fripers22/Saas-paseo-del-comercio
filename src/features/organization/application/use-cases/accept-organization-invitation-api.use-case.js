import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import { acceptOrganizationInvitation } from '../../infrastructure/repositories/organization-member-api.repository.js';
import { removeNotificationsByMemberReference } from '../../infrastructure/repositories/organization-notification-api.repository.js';

export async function acceptOrganizationInvitationApiUseCase(method, query = {}) {
  if (method !== 'PUT') {
    return {
      status: 405,
      body: {
        success: false,
        error: 'Metodo no permitido'
      }
    };
  }

  const memberId = parsePositiveInteger(query.memberId);

  if (!memberId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'ID de miembro invalido'
      }
    };
  }

  const updatedMember = await acceptOrganizationInvitation(memberId);

  try {
    await removeNotificationsByMemberReference(memberId);
  } catch {
    // Se ignora para no bloquear la aceptacion.
  }

  return {
    status: 200,
    body: {
      success: true,
      data: updatedMember,
      message: 'Invitacion aceptada exitosamente'
    }
  };
}
