import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

export async function findUserByClerkUserId(clerkUserId) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id')
    .eq('clerk_user_id', clerkUserId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function findOwnedStore({ storeId, ownerId }) {
  const { data, error } = await supabaseAdmin
    .from('tienda')
    .select('id')
    .eq('id', storeId)
    .eq('id_propietario', ownerId)
    .single();

  if (error) throw error;
  return data;
}

export async function runStoreKpisRpc({ storeId, startDate, endDate }) {
  const { data, error } = await supabaseAdmin.rpc('obtener_kpis_tienda', {
    p_tienda_id: Number.parseInt(storeId, 10),
    p_fecha_inicio: startDate,
    p_fecha_fin: endDate,
  });

  if (error) throw error;
  return data;
}

export async function getStoreProductTotals(storeId) {
  const { data, error } = await supabaseAdmin
    .from('producto')
    .select('total_visualizaciones, total_clicks_whatsapp, total_compartidos, total_clicks_instagram, total_clicks_facebook')
    .eq('tienda_id', Number.parseInt(storeId, 10));

  if (error) throw error;
  return data || [];
}

export async function getStoreProductIds(storeId) {
  const { data, error } = await supabaseAdmin
    .from('producto')
    .select('id')
    .eq('tienda_id', Number.parseInt(storeId, 10));

  if (error) throw error;
  return (data || []).map((item) => item.id);
}

export async function getStoreInteractionsWithoutProduct(storeId) {
  const { data, error } = await supabaseAdmin
    .from('interaccion')
    .select('tipo_interaccion')
    .eq('tienda_id', Number.parseInt(storeId, 10))
    .is('producto_id', null);

  if (error) throw error;
  return data || [];
}

export async function runHistoricoRpc({ storeId, startDate, endDate }) {
  const { data, error } = await supabaseAdmin.rpc('obtener_estadisticas_historico', {
    p_tienda_id: Number.parseInt(storeId, 10),
    p_fecha_inicio: startDate,
    p_fecha_fin: endDate,
  });

  if (error) throw error;
  return data;
}

export async function getInteractionsInRange({ storeId, productIds, startDate, endDate }) {
  const productFilter = Array.isArray(productIds) && productIds.length > 0
    ? `,producto_id.in.(${productIds.join(',')})`
    : '';

  const { data, error } = await supabaseAdmin
    .from('interaccion')
    .select('fecha_creacion, tipo_interaccion')
    .gte('fecha_creacion', `${startDate}T00:00:00`)
    .lte('fecha_creacion', `${endDate}T23:59:59`)
    .or(`tienda_id.eq.${Number.parseInt(storeId, 10)}${productFilter}`)
    .order('fecha_creacion', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function runTopProductsRpc({ storeId, metric, limit, startDate, endDate }) {
  const { data, error } = await supabaseAdmin.rpc('obtener_productos_top', {
    p_tienda_id: Number.parseInt(storeId, 10),
    p_metrica: metric,
    p_limite: Number.parseInt(limit, 10),
    p_fecha_inicio: startDate,
    p_fecha_fin: endDate,
  });

  if (error) throw error;
  return data;
}

export async function getTopProductsFallback({ storeId, metric, limit }) {
  const { data, error } = await supabaseAdmin
    .from('producto')
    .select(`id,nombre,total_${metric}`)
    .eq('tienda_id', storeId)
    .order(`total_${metric}`, { ascending: false })
    .limit(Number.parseInt(limit, 10));

  if (error) throw error;
  return data || [];
}
