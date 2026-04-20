import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';
import { getImagenesByTienda } from '../../../../../backend/supabase/models/imagenes/ImagenTienda.model.js';

export async function listStoresByOrganizationPaginated(organizationId, offset, limit) {
  const { data, error, count } = await supabaseAdmin
    .from('tienda')
    .select('*', { count: 'exact' })
    .eq('organizacion_id', organizationId)
    .range(offset, offset + limit - 1)
    .order('fecha_creacion', { ascending: false });

  if (error) throw error;

  return {
    stores: data || [],
    total: count || 0
  };
}

export async function listStoresByOwner(ownerUserId) {
  const { data, error } = await supabaseAdmin
    .from('tienda')
    .select('*')
    .eq('id_propietario', ownerUserId);

  if (error) throw error;
  return data || [];
}

export async function listStoresByOwnerWithEmbeddedImages(ownerUserId) {
  const { data, error } = await supabaseAdmin
    .from('tienda')
    .select(`
      id,
      nombre_tienda,
      imagen_tienda!tienda_id (
        url_imagen,
        tipo_imagen,
        activa
      )
    `)
    .eq('id_propietario', ownerUserId);

  if (error) throw error;
  return data || [];
}

export async function listActiveOrganizationMembers(organizationId) {
  const { data, error } = await supabaseAdmin
    .from('miembros_organizacion')
    .select('id, usuario_id, nombre, email')
    .eq('organizacion_id', organizationId)
    .eq('estado', 'Activo')
    .order('fecha_invitacion', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getOrganizationHostSummary(organizationId) {
  const { data, error } = await supabaseAdmin
    .from('organizacion')
    .select('anfitrion_id, email_anfitrion, nombre')
    .eq('id', organizationId)
    .single();

  if (error) return null;
  return data;
}

export async function getUserNameAndEmail(userId) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('nombre_completo, email')
    .eq('id', userId)
    .single();

  if (error) return null;
  return data;
}

export async function getStoreImages(storeId) {
  return getImagenesByTienda(storeId);
}
