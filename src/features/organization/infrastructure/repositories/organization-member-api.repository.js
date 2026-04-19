import miembroService from '../../../../../backend/supabase/services/organizacion/miembro.service.js';
import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

export const MEMBER_STATUS = miembroService.ESTADO_MIEMBRO;
export const MEMBER_ROLE = miembroService.ROL_MIEMBRO;
export const MAX_ORGANIZATION_MEMBERS = miembroService.MAX_MEMBERS;

export async function getOrganizationMembers(organizationId) {
  return miembroService.obtenerMiembrosOrganizacion(organizationId);
}

export async function getOrganizationMember(memberId) {
  return miembroService.obtenerMiembro(memberId);
}

export async function inviteOrganizationMember(data) {
  return miembroService.invitarMiembro(data);
}

export async function updateOrganizationMember(memberId, updates) {
  return miembroService.actualizarMiembro(memberId, updates);
}

export async function deleteOrganizationMember(memberId) {
  return miembroService.eliminarMiembro(memberId);
}

export async function acceptOrganizationInvitation(memberId) {
  return miembroService.aceptarInvitacionMiembro(memberId);
}

export async function rejectOrganizationInvitation(memberId) {
  return miembroService.rechazarInvitacionMiembro(memberId);
}

export async function countOrganizationActiveMembers(organizationId) {
  return miembroService.contarMiembrosActivos(organizationId);
}

export async function getAuthenticatedUserByClerkId(clerkUserId) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id, clerk_user_id')
    .eq('clerk_user_id', clerkUserId)
    .single();

  if (error) return null;
  return data;
}

export async function getOrganizationUserById(userId) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id, roles_id, nombre_completo, email')
    .eq('id', userId)
    .single();

  if (error) return null;
  return data;
}

export async function getSingleStoreByOwner(userId) {
  const { data, error } = await supabaseAdmin
    .from('tienda')
    .select('id, nombre_tienda')
    .eq('id_propietario', userId)
    .limit(1);

  if (error) throw error;
  return Array.isArray(data) ? data[0] || null : null;
}

export async function getMemberByEmail(organizationId, email) {
  const { data, error } = await supabaseAdmin
    .from('miembros_organizacion')
    .select('id, estado')
    .eq('organizacion_id', organizationId)
    .eq('email', email)
    .single();

  if (error) return null;
  return data;
}

export async function resetRejectedInvitation(memberId, invitedBy = null) {
  const { data, error } = await supabaseAdmin
    .from('miembros_organizacion')
    .update({
      estado: MEMBER_STATUS.PENDIENTE,
      fecha_invitacion: new Date().toISOString(),
      fecha_aceptacion: null,
      invitado_por: invitedBy
    })
    .eq('id', memberId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getOrganizationMemberRecord(organizationId, memberId) {
  const { data, error } = await supabaseAdmin
    .from('miembros_organizacion')
    .select('*')
    .eq('id', memberId)
    .eq('organizacion_id', organizationId)
    .single();

  if (error) return null;
  return data;
}

export async function updateOrganizationMemberInvitationToPending(memberId) {
  const { data, error } = await supabaseAdmin
    .from('miembros_organizacion')
    .update({
      estado: MEMBER_STATUS.PENDIENTE,
      fecha_invitacion: new Date().toISOString(),
      fecha_aceptacion: null
    })
    .eq('id', memberId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
