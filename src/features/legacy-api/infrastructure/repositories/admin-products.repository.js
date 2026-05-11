import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

export async function findActiveCategoryByName(categoryName) {
  const { data, error } = await supabaseAdmin
    .from('categoria')
    .select('id')
    .ilike('nombre', categoryName)
    .eq('activa', true)
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createCategory(categoryName) {
  const { data, error } = await supabaseAdmin
    .from('categoria')
    .insert([{ nombre: categoryName, descripcion: `Categoría de ${categoryName}`, activa: true }])
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

export async function createProduct(productData) {
  const { data, error } = await supabaseAdmin
    .from('producto')
    .insert([productData])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function insertProductImage(imageRow) {
  const { data, error } = await supabaseAdmin
    .from('imagen_productos')
    .insert([imageRow])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function insertProductFeatures(featureRows) {
  if (!Array.isArray(featureRows) || featureRows.length === 0) return [];

  const { data, error } = await supabaseAdmin
    .from('caracteristicas')
    .insert(featureRows)
    .select();

  if (error) throw error;
  return data || [];
}

export async function insertProductTags(tagRows) {
  if (!Array.isArray(tagRows) || tagRows.length === 0) return [];

  const { data, error } = await supabaseAdmin
    .from('etiqueta_producto')
    .insert(tagRows)
    .select();

  if (error) throw error;
  return data || [];
}
