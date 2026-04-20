import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';
import organizacionService from '../../../../../backend/supabase/services/organizacion/organizacion.service.js';
import {
  getOrganizacionesByAnfitrion,
  hasOrganizacion,
  validarYNormalizarRedesSociales
} from '../../../../../backend/supabase/models/organizacion/Organizacion.model.js';

export async function createOrganization(organizationData) {
  return organizacionService.crearOrganizacionCompleta(organizationData);
}

export async function updateOrganization(organizationId, updates) {
  return organizacionService.actualizarOrganizacionCompleta(organizationId, updates);
}

export async function hasOrganizationForHost(hostId) {
  return hasOrganizacion(hostId);
}

export async function getOrganizationsByHost(hostId) {
  return getOrganizacionesByAnfitrion(hostId);
}

export function normalizeOrganizationSocialNetworks(socialNetworks) {
  return validarYNormalizarRedesSociales(socialNetworks);
}

export async function deleteOrganizationImages(organizationId) {
  const { error } = await supabaseAdmin
    .from('imagen_organizacion')
    .delete()
    .eq('organizacion_id', organizationId);

  if (error) throw error;
}

export async function deleteOrganizationMembers(organizationId) {
  const { error } = await supabaseAdmin
    .from('miembros_organizacion')
    .delete()
    .eq('organizacion_id', organizationId);

  if (error) throw error;
}

export async function deleteOrganizationNotifications(organizationId) {
  const { error } = await supabaseAdmin
    .from('notificacion')
    .delete()
    .or(`metadata->>organizacion_id.eq.${organizationId}`);

  if (error) throw error;
}

export async function clearStoresOrganizationReference(organizationId) {
  const { error } = await supabaseAdmin
    .from('tienda')
    .update({ organizacion_id: null })
    .eq('organizacion_id', organizationId);

  if (error) throw error;
}

export async function deleteOrganizationRecord(organizationId) {
  const { data, error } = await supabaseAdmin
    .from('organizacion')
    .delete()
    .eq('id', organizationId)
    .select();

  if (error) throw error;
  return data || [];
}
