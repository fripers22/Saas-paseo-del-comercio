import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import { getOrganizationByIdRaw } from '../../infrastructure/repositories/organization-api-read.repository.js';
import {
  MEMBER_ROLE,
  MEMBER_STATUS,
  getOrganizationMember,
  updateOrganizationMember
} from '../../infrastructure/repositories/organization-member-api.repository.js';

function fail(status, error, message) {
  return { status, body: { success: false, error, message } };
}

function buildMemberUpdates(payload, member) {
  const updates = {};

  if (payload.rol_id !== undefined) {
    const validRoles = [MEMBER_ROLE.CLIENTE, MEMBER_ROLE.EMPRENDEDOR];
    const parsedRole = Number(payload.rol_id);
    if (!validRoles.includes(parsedRole)) return { error: fail(400, 'Rol invalido', 'El rol debe ser 1 (Cliente) o 5 (Emprendedor)') };
    updates.rol_id = parsedRole;
  }

  if (payload.estado !== undefined) {
    const validStatuses = Object.values(MEMBER_STATUS);
    if (!validStatuses.includes(payload.estado)) {
      return { error: fail(400, 'Estado invalido', `El estado debe ser uno de: ${validStatuses.join(', ')}`) };
    }

    updates.estado = payload.estado;
    if (payload.estado === MEMBER_STATUS.ACTIVO && !member.fecha_aceptacion) {
      updates.fecha_aceptacion = new Date().toISOString();
    }
  }

  if (payload.nombre !== undefined && String(payload.nombre).trim()) {
    updates.nombre = String(payload.nombre).trim();
  }

  if (Object.keys(updates).length === 0) {
    return { error: fail(400, 'Sin cambios', 'No se proporcionaron campos para actualizar') };
  }

  return { updates };
}

export async function updateOrganizationMemberApiUseCase(method, query = {}, payload = {}) {
  if (method !== 'PUT') return null;

  const organizationId = parsePositiveInteger(query.id);
  const memberId = parsePositiveInteger(query.memberId);

  if (!organizationId || !memberId) return fail(400, 'IDs requeridos', 'Debe proporcionar el ID de la organizacion y del miembro');

  const organization = await getOrganizationByIdRaw(organizationId);
  if (!organization) return fail(404, 'Organizacion no encontrada', `No existe una organizacion con ID ${organizationId}`);

  const member = await getOrganizationMember(memberId);
  if (!member) return fail(404, 'Miembro no encontrado', `No existe un miembro con ID ${memberId}`);

  if (String(member.organizacion_id) !== String(organizationId)) {
    return fail(403, 'Miembro no pertenece a esta organizacion', 'El miembro no pertenece a la organizacion especificada');
  }

  if (member.email === organization.email_anfitrion) {
    return fail(403, 'No se puede modificar al anfitrion', 'El anfitrion de la organizacion no puede ser modificado');
  }

  const { updates, error } = buildMemberUpdates(payload, member);
  if (error) return error;

  const updatedMember = await updateOrganizationMember(memberId, updates);

  return {
    status: 200,
    body: {
      success: true,
      data: updatedMember,
      message: 'Miembro actualizado exitosamente',
      metadata: {
        campos_actualizados: Object.keys(updates),
        timestamp: new Date().toISOString()
      }
    }
  };
}
