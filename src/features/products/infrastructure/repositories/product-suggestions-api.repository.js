import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

const CURRENT_PRODUCT_FIELDS = `
  id,
  nombre,
  precio_base,
  categoria_id,
  tienda_id,
  calificacion_promedio,
  total_valoracion,
  etiqueta_producto (
    id,
    nombre,
    color,
    icono
  )
`;

const SUGGESTION_FIELDS = `
  id,
  nombre,
  precio_base,
  cantidad,
  estado_producto,
  calificacion_promedio,
  total_valoracion,
  tienda_id,
  categoria_id,
  imagen_productos!left (
    url_imagen,
    orden,
    activa
  ),
  etiqueta_producto (
    id,
    nombre,
    color,
    icono
  )
`;

function applyBaseSuggestionFilters(query, productId) {
  return query
    .neq('id', productId)
    .eq('estado_producto', 'publicado')
    .gt('cantidad', 0)
    .eq('imagen_productos.activa', true);
}

export async function getCurrentProductForSuggestions(productId) {
  const { data, error } = await supabaseAdmin
    .from('producto')
    .select(CURRENT_PRODUCT_FIELDS)
    .eq('id', productId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getSameCategorySuggestionProducts(productId, categoryId) {
  const query = applyBaseSuggestionFilters(
    supabaseAdmin.from('producto').select(SUGGESTION_FIELDS).eq('categoria_id', categoryId),
    productId
  ).limit(20);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getSameStoreSuggestionProducts(productId, storeId) {
  const query = applyBaseSuggestionFilters(
    supabaseAdmin.from('producto').select(SUGGESTION_FIELDS).eq('tienda_id', storeId),
    productId
  ).limit(10);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getTrendingSuggestionProducts(productId, categoryId) {
  const query = applyBaseSuggestionFilters(
    supabaseAdmin.from('producto').select(SUGGESTION_FIELDS).neq('categoria_id', categoryId),
    productId
  )
    .gte('calificacion_promedio', 4)
    .order('total_valoracion', { ascending: false })
    .limit(10);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}
