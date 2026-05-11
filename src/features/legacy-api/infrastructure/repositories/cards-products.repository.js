import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

export async function findActiveCategoryByName(categoryName) {
  const { data, error } = await supabaseAdmin
    .from('categoria')
    .select('id')
    .ilike('nombre', categoryName)
    .eq('activa', true)
    .limit(1)
    .single();

  if (error) return null;
  return data;
}

export async function findProductsForCards({ categoryId, storeId, status, limit, offset }) {
  let query = supabaseAdmin
    .from('producto')
    .select(`
      id,
      nombre,
      descripcion,
      precio_base,
      cantidad,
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
      imagen_productos!left (
        url_imagen,
        orden,
        activa
      )
    `);

  if (status !== null && status !== undefined) {
    query = query.eq('estado_producto', status || 'publicado');
  }

  if (categoryId) {
    query = query.eq('categoria_id', categoryId);
  }

  if (storeId) {
    query = query.eq('tienda_id', storeId);
  }

  query = query.range(offset, offset + limit - 1);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}
