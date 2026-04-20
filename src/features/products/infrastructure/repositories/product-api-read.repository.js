import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

const PRODUCT_CARD_FIELDS = `
  id,
  nombre,
  precio_base,
  calificacion_promedio,
  total_valoracion,
  tienda_id,
  imagen_productos!left (
    url_imagen,
    url_thumb,
    url_medium,
    url_large,
    orden,
    activa
  )
`;

export async function findActiveCategoryIdByName(categoryName) {
  const { data, error } = await supabaseAdmin
    .from('categoria')
    .select('id')
    .ilike('nombre', categoryName)
    .eq('activa', true)
    .limit(1)
    .maybeSingle();

  if (error) return null;
  return data?.id || null;
}

export async function getProductCards({ categoryId, storeId, status, limit, offset }) {
  let query = supabaseAdmin
    .from('producto')
    .select(PRODUCT_CARD_FIELDS)
    .eq('estado_producto', status)
    .eq('imagen_productos.activa', true)
    .range(offset, offset + limit - 1);

  if (categoryId) {
    query = query.eq('categoria_id', categoryId);
  }

  if (storeId) {
    query = query.eq('tienda_id', storeId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return data || [];
}

export async function getProductStoreId(productId) {
  const { data, error } = await supabaseAdmin
    .from('producto')
    .select('tienda_id')
    .eq('id', productId)
    .maybeSingle();

  if (error) throw error;
  return data?.tienda_id || null;
}

async function queryImageRows(tableName, relationColumn, fieldName, productId) {
  const { data, error } = await supabaseAdmin
    .from(tableName)
    .select(`${fieldName}, url_thumb, url_medium, url_large`)
    .eq(relationColumn, productId);

  if (error) return [];
  return data || [];
}

async function getImageUrlsFromTable(tableName, productId, fieldName) {
  let rows = await queryImageRows(tableName, 'id_producto', fieldName, productId);

  if (rows.length === 0) {
    rows = await queryImageRows(tableName, 'producto_id', fieldName, productId);
  }

  return rows.flatMap((row) => [
    row[fieldName],
    row.url_thumb,
    row.url_medium,
    row.url_large
  ]).filter(Boolean);
}

export async function getProductImageUrls(productId) {
  const fromPluralTable = await getImageUrlsFromTable('imagen_productos', productId, 'url_imagen');
  if (fromPluralTable.length > 0) return fromPluralTable;

  const fromLegacyTable = await getImageUrlsFromTable('imagen_producto', productId, 'url_imagen');
  return fromLegacyTable;
}
