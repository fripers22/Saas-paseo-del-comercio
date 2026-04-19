import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';
import organizacionService from '../../../../../backend/supabase/services/organizacion/organizacion.service.js';
import { TIPO_ORGANIZACION } from '../../../../../backend/supabase/models/organizacion/Organizacion.model.js';

export async function listOrganizations(options) {
  return organizacionService.getAllOrganizacionesConImagenes(options);
}

export async function searchOrganizations(searchTerm) {
  return organizacionService.buscarOrganizaciones(searchTerm);
}

export async function getOrganizationByIdRaw(organizationId) {
  const { data, error } = await supabaseAdmin
    .from('organizacion')
    .select('*')
    .eq('id', organizationId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function getOrganizationImages(organizationId) {
  const { data, error } = await supabaseAdmin
    .from('imagen_organizacion')
    .select('*')
    .eq('organizacion_id', organizationId);

  if (error) throw error;
  return data || [];
}

export async function getUserSummaryById(userId) {
  if (!userId) return null;

  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id, nombre_completo, email')
    .eq('id', userId)
    .single();

  if (error) return null;
  return data;
}

export function getOrganizationTypeEntries() {
  return Object.entries(TIPO_ORGANIZACION);
}

export async function getOrganizationByHostId(hostId) {
  const { data, error } = await supabaseAdmin
    .from('organizacion')
    .select('id, nombre, descripcion, anfitrion_id, tipo_organizacion, fecha_creacion')
    .eq('anfitrion_id', hostId)
    .maybeSingle();

  if (error) throw error;
  return data || null;
}

export async function getUserIdByClerkId(clerkUserId) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id')
    .eq('clerk_user_id', clerkUserId)
    .single();

  if (error) return null;
  return data?.id || null;
}

export async function getMembershipsByUserId(userId) {
  const { data, error } = await supabaseAdmin
    .from('miembros_organizacion')
    .select('id, organizacion_id, usuario_id, email, nombre, rol_id, estado, fecha_invitacion, fecha_aceptacion, invitado_por')
    .eq('usuario_id', userId)
    .order('fecha_invitacion', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getOrganizationForMembers(organizationId) {
  const { data, error } = await supabaseAdmin
    .from('organizacion')
    .select('id, nombre, anfitrion_id, email_anfitrion')
    .eq('id', organizationId)
    .single();

  if (error) return null;
  return data;
}

export async function getActiveOrganizationMembers(organizationId) {
  const { data, error } = await supabaseAdmin
    .from('miembros_organizacion')
    .select('*')
    .eq('organizacion_id', organizationId)
    .eq('estado', 'Activo');

  if (error) throw error;
  return data || [];
}
