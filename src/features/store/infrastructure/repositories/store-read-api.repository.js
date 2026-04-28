import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

const LIST_SELECT_FIELDS = 'id,nombre_tienda,descripcion,redes_sociales,fecha_creacion,organizacion_id,id_propietario,imagen_tienda!imagen_tienda_tienda_id_fkey(url_imagen,url_thumb,url_medium,url_large,tipo_imagen,activa)';
const DETAIL_SELECT_FIELDS = 'id,nombre_tienda,descripcion,direccion,email_contacto,telefono_contacto,redes_sociales,fecha_creacion,id_propietario,imagen_tienda!imagen_tienda_tienda_id_fkey(url_imagen,url_thumb,url_medium,url_large,tipo_imagen,activa)';
const USER_TABLE = 'usuario';
const STORE_TABLE = 'tienda';

function uniqueStoreIds(rows = []) {
  return [...new Set(rows.map((row) => row.tienda_id).filter(Boolean))];
}

async function resolveCountWithFallback(primaryQuery, fallbackQueryBuilder) {
  const { count, error } = await primaryQuery;
  if (error) throw error;
  if (Number.isFinite(count)) return count;

  const { data, error: fallbackError } = await fallbackQueryBuilder();
  if (fallbackError) throw fallbackError;
  return Array.isArray(data) ? data.length : 0;
}

async function getUserByField(fieldName, value) {
  if (!value) return null;
  const { data, error } = await supabaseAdmin.from(USER_TABLE).select('*').eq(fieldName, value).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getUserByAuthIdentity({ clerkUserId, firebaseUserId, authUserId, authProvider } = {}) {
  const provider = String(authProvider || '').toLowerCase();
  if (provider === 'clerk') return getUserByField('clerk_user_id', clerkUserId || authUserId);
  if (provider === 'firebase') return getUserByField('firebase_user_id', firebaseUserId || authUserId);

  const byClerk = await getUserByField('clerk_user_id', clerkUserId || authUserId);
  if (byClerk) return byClerk;
  return getUserByField('firebase_user_id', firebaseUserId || authUserId);
}

export async function getStoresByOwnerId(ownerId) {
  // ✅ Guard clause: validar que ownerId no sea null/undefined
  if (!ownerId) {
    console.warn('[getStoresByOwnerId] ⚠️ ownerId es null/undefined, retornando array vacío');
    return [];
  }

  const { data, error } = await supabaseAdmin
    .from(STORE_TABLE)
    .select('*')
    .eq('id_propietario', ownerId)
    .order('fecha_creacion', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function countStoresByOwnerId(ownerId) {
  return resolveCountWithFallback(
    supabaseAdmin
      .from(STORE_TABLE)
      .select('id', { count: 'exact', head: true })
      .eq('id_propietario', ownerId),
    () => supabaseAdmin.from(STORE_TABLE).select('id').eq('id_propietario', ownerId)
  );
}

export async function findCategoryIdByName(categoryName) {
  const { data, error } = await supabaseAdmin.from('categoria').select('id').ilike('nombre', categoryName).single();
  if (error) return null;
  return data?.id || null;
}

export async function getPublishedStoreIdsByCategory(categoryId = null) {
  let query = supabaseAdmin.from('producto').select('tienda_id').eq('estado_producto', 'publicado');
  if (categoryId) query = query.eq('categoria_id', categoryId);
  const { data, error } = await query;
  if (error) throw error;
  return uniqueStoreIds(data);
}

export async function getStoresForList({ ownerId, searchTerm, storeIds, limit }) {
  if (Array.isArray(storeIds) && storeIds.length === 0) return [];

  let query = supabaseAdmin.from(STORE_TABLE).select(LIST_SELECT_FIELDS);
  if (ownerId) query = query.eq('id_propietario', ownerId);
  if (searchTerm) query = query.or(`nombre_tienda.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%`);
  if (Array.isArray(storeIds) && storeIds.length > 0) query = query.in('id', storeIds);
  if (limit) query = query.limit(limit);

  const { data, error } = await query.order('nombre_tienda', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getStoreByIdWithImages(storeId) {
  const { data, error } = await supabaseAdmin
    .from(STORE_TABLE)
    .select(DETAIL_SELECT_FIELDS)
    .eq('id', storeId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function countPublishedProductsByStoreId(storeId) {
  return resolveCountWithFallback(
    supabaseAdmin
      .from('producto')
      .select('id', { count: 'exact', head: true })
      .eq('tienda_id', storeId)
      .eq('estado_producto', 'publicado'),
    () => supabaseAdmin
      .from('producto')
      .select('id')
      .eq('tienda_id', storeId)
      .eq('estado_producto', 'publicado')
  );
}

export async function getStoreSchedulesById(storeId) {
  const { data, error } = await supabaseAdmin
    .from('horario')
    .select('dia_semana, apertura, cierre, cerrado')
    .eq('tienda_id', storeId)
    .order('dia_semana', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function getStoreTagsById(storeId) {
  const { data, error } = await supabaseAdmin
    .from('etiqueta_tienda')
    .select('id, nombre, icono, color')
    .eq('tienda_id', storeId);
  if (error) throw error;
  return data ?? [];
}
