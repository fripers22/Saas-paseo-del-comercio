import { parsePositiveInteger, validateEmail } from '../services/organization-api-validation.service.js';
import { getOrganizationByIdRaw } from '../../infrastructure/repositories/organization-api-read.repository.js';
import {
  countOrganizationActiveMembers,
  getAuthenticatedUserByClerkId,
  getMemberByEmail,
  getOrganizationUserById,
  getSingleStoreByOwner,
  inviteOrganizationMember,
  MEMBER_ROLE,
  MEMBER_STATUS,
  MAX_ORGANIZATION_MEMBERS,
  resetRejectedInvitation
} from '../../infrastructure/repositories/organization-member-api.repository.js';
import { createOrganizationInvitationNotification } from '../../infrastructure/repositories/organization-notification-api.repository.js';

const ENTREPRENEUR_ROLE_ID = 5;

function fail(status, error, message, extra = {}) {
  return { status, body: { success: false, error, message, ...extra } };
}

function normalizeRole(roleId) {
  const validRoles = [MEMBER_ROLE.CLIENTE, MEMBER_ROLE.EMPRENDEDOR];
  const parsed = Number(roleId);
  return validRoles.includes(parsed) ? parsed : MEMBER_ROLE.CLIENTE;
}

async function sendInvitationNotification(payload) {
  try {
    await createOrganizationInvitationNotification(payload);
  } catch {
    // No se bloquea la operación principal por fallos de notificación.
  }
}

export async function inviteOrganizationMemberApiUseCase(method, query = {}, payload = {}, clerkUserId = null) {
  if (method !== 'POST') return null;

  const organizationId = parsePositiveInteger(query.id);
  if (!organizationId) return fail(400, 'ID de organizacion requerido', 'Debe proporcionar el ID de la organizacion');

  if (!clerkUserId) return fail(401, 'No autorizado', 'Debe iniciar sesion para acceder a este recurso');

  const organization = await getOrganizationByIdRaw(organizationId);
  if (!organization) return fail(404, 'Organizacion no encontrada', `No existe una organizacion con ID ${organizationId}`);

  const authUser = await getAuthenticatedUserByClerkId(clerkUserId);
  if (!authUser) return fail(403, 'Usuario no encontrado', 'No se pudo verificar tu identidad');

  if (organization.anfitrion_id !== authUser.id) {
    return fail(403, 'Permisos insuficientes', 'Solo el propietario de la organizacion puede invitar miembros');
  }

  if (!payload.email || !payload.nombre || !payload.usuario_id) {
    return fail(400, 'Datos incompletos', 'Los campos usuario_id, email y nombre son obligatorios');
  }

  if (!validateEmail(payload.email)) return fail(400, 'Email invalido', 'El formato del email no es valido');

  const inviteeUserId = parsePositiveInteger(payload.usuario_id);
  if (!inviteeUserId) return fail(400, 'Datos incompletos', 'Los campos usuario_id, email y nombre son obligatorios');

  const inviteeUser = await getOrganizationUserById(inviteeUserId);
  if (!inviteeUser) return fail(404, 'Usuario no encontrado', 'El usuario especificado no existe');

  if (inviteeUser.roles_id !== ENTREPRENEUR_ROLE_ID) {
    return fail(403, 'Usuario no es emprendedor', 'Solo se pueden invitar usuarios con rol de emprendedor');
  }

  const store = await getSingleStoreByOwner(inviteeUserId);
  if (!store) {
    return fail(403, 'Usuario sin tienda', 'Este usuario no tiene una tienda creada', {
      errorType: 'NO_STORE',
      data: { usuario_id: inviteeUserId, nombre: inviteeUser.nombre_completo, email: payload.email }
    });
  }

  const activeMembersCount = await countOrganizationActiveMembers(organizationId);
  if (activeMembersCount >= MAX_ORGANIZATION_MEMBERS) {
    return fail(
      409,
      'Limite alcanzado',
      `Esta organizacion ya alcanzo el limite maximo de ${MAX_ORGANIZATION_MEMBERS} miembros`,
      { data: { current_members: activeMembersCount, max_members: MAX_ORGANIZATION_MEMBERS } }
    );
  }

  const existingMember = await getMemberByEmail(organizationId, payload.email);

  if (existingMember && existingMember.estado === MEMBER_STATUS.RECHAZADO) {
    const resentMember = await resetRejectedInvitation(existingMember.id, payload.invitado_por || null);

    await sendInvitationNotification({
      remitenteId: authUser.id,
      destinatarioId: inviteeUserId,
      organizacionNombre: organization.nombre,
      organizacionId: organizationId,
      miembroId: existingMember.id
    });

    return { status: 200, body: { success: true, message: 'Invitacion reenviada exitosamente', data: resentMember } };
  }

  if (existingMember) {
    return fail(409, 'Email duplicado', 'Este email ya pertenece a la organizacion', { data: { email: payload.email } });
  }

  const invitedMember = await inviteOrganizationMember({
    organizacion_id: organizationId,
    usuario_id: inviteeUserId,
    email: payload.email,
    nombre: payload.nombre,
    rol_id: normalizeRole(payload.rol_id),
    invitado_por: payload.invitado_por || null
  });

  await sendInvitationNotification({
    remitenteId: authUser.id,
    destinatarioId: inviteeUserId,
    organizacionNombre: organization.nombre,
    organizacionId: organizationId,
    miembroId: invitedMember.id
  });

  return {
    status: 201,
    body: {
      success: true,
      data: invitedMember,
      message: 'Invitacion enviada exitosamente',
      metadata: {
        miembro_id: invitedMember.id,
        organizacion_id: organizationId,
        estado: invitedMember.estado,
        timestamp: new Date().toISOString()
      }
    }
  };
}
