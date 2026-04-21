import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

const USER_SEARCH_FIELDS = 'id, nombre_completo, email, roles_id';

export async function searchUsersByTerm(term) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select(USER_SEARCH_FIELDS)
    .or(`nombre_completo.ilike.${term},email.ilike.${term}`)
    .limit(50)
    .order('nombre_completo', { ascending: true });

  if (error) {
    throw new Error('USER_SEARCH_QUERY_FAILED');
  }

  return data ?? [];
}

export async function getOrganizationHostId(organizationId) {
  const { data, error } = await supabaseAdmin
    .from('organizacion')
    .select('anfitrion_id')
    .eq('id', organizationId)
    .single();

  if (error) {
    throw new Error('ORGANIZATION_HOST_QUERY_FAILED');
  }

  return data?.anfitrion_id ?? null;
}

export async function getOrganizationMembers(organizationId) {
  const { data, error } = await supabaseAdmin
    .from('miembros_organizacion')
    .select('usuario_id, estado')
    .eq('organizacion_id', organizationId);

  if (error) {
    throw new Error('ORGANIZATION_MEMBERS_QUERY_FAILED');
  }

  return data ?? [];
}
