import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import { getOrganizationByIdRaw } from '../../infrastructure/repositories/organization-api-read.repository.js';
import { deleteOrganizationMember, getOrganizationMember } from '../../infrastructure/repositories/organization-member-api.repository.js';
import {
  createOrganizationMemberAbandonNotification,
  createOrganizationMemberExpulsionNotification,
  removeNotificationsByMemberReference
} from '../../infrastructure/repositories/organization-notification-api.repository.js';

async function tryRun(operation) {
  try {
    await operation();
  } catch {
    // Ignorar errores secundarios para preservar el flujo principal.
  }
}

export async function deleteOrganizationMemberApiUseCase(method, query = {}) {
  if (method !== 'DELETE') {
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

  if (member.email === organization.email_anfitrion) {
    return {
      status: 403,
      body: {
        success: false,
        error: 'No se puede eliminar al anfitrion',
        message: 'El anfitrion de la organizacion no puede ser eliminado'
      }
    };
  }

  const isVoluntaryExit = String(query.voluntary || 'false') === 'true';

  if (member.usuario_id && !isVoluntaryExit) {
    await tryRun(() =>
      createOrganizationMemberExpulsionNotification({
        anfitrionId: organization.anfitrion_id || organization?.metadata?.anfitrionId,
        usuarioIdExpulsado: member.usuario_id,
        organizacionId: organizationId,
        organizacionNombre: organization.nombre || organization.name
      })
    );
  }

  if (member.usuario_id && isVoluntaryExit) {
    await tryRun(() =>
      createOrganizationMemberAbandonNotification({
        anfitrionId: organization.anfitrion_id || organization?.metadata?.anfitrionId,
        usuarioIdQueAbandona: member.usuario_id,
        nombreMiembro: member.nombre,
        emailMiembro: member.email,
        organizacionId: organizationId,
        organizacionNombre: organization.nombre || organization.name
      })
    );
  }

  await tryRun(() => removeNotificationsByMemberReference(memberId));

  await deleteOrganizationMember(memberId);

  return {
    status: 200,
    body: {
      success: true,
      data: {
        id: memberId,
        email: member.email,
        nombre: member.nombre
      },
      message: `${member.nombre} ha sido removido de la organizacion`,
      metadata: {
        organizacion_id: organizationId,
        miembro_eliminado: memberId,
        timestamp: new Date().toISOString()
      }
    }
  };
}
