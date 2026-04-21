import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

const PRODUCTS_LIMIT = 500;
const STORES_LIMIT = 200;

const PRODUCT_SEARCH_FIELDS = `
  id,
  nombre,
  descripcion,
  precio_base,
  calificacion_promedio,
  total_valoracion,
  total_visualizaciones,
  tienda_id,
  categoria_id,
  estado_producto,
  categoria!inner (
    id,
    nombre
  ),
  tienda!inner (
    id,
    nombre_tienda
  ),
  imagen_productos!left (
    url_imagen,
    url_thumb,
    url_medium,
    url_large,
    orden,
    activa
  )
`;

const STORE_SEARCH_FIELDS = `
  id,
  nombre_tienda,
  descripcion,
  redes_sociales,
  fecha_creacion,
  organizacion_id,
  id_propietario,
  imagen_tienda!imagen_tienda_tienda_id_fkey (
    url_imagen,
    url_thumb,
    url_medium,
    url_large,
    tipo_imagen,
    activa
  )
`;

export async function getPublishedProductsForSearch() {
  const { data, error } = await supabaseAdmin
    .from('producto')
    .select(PRODUCT_SEARCH_FIELDS)
    .eq('estado_producto', 'publicado')
    .limit(PRODUCTS_LIMIT);

  if (error) throw new Error('SEARCH_PRODUCTS_QUERY_FAILED');
  return data ?? [];
}

export async function getStoresForSearch() {
  const { data, error } = await supabaseAdmin
    .from('tienda')
    .select(STORE_SEARCH_FIELDS)
    .limit(STORES_LIMIT);

  if (error) throw new Error('SEARCH_STORES_QUERY_FAILED');
  return data ?? [];
}
