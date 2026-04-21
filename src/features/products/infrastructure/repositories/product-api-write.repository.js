import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';
import {
  createProductComplete,
  deleteProductComplete,
  fetchProductComplete,
  updateProductComplete
} from '../../../../../backend/supabase/services/products.service.js';

export async function getCompleteProductById(productId) {
  return fetchProductComplete(productId);
}

export async function createProductWithRelations(productData, images, tags, features) {
  return createProductComplete(productData, images, tags, features);
}

export async function updateCompleteProductById(productId, payload) {
  return updateProductComplete(productId, payload);
}

export async function deleteCompleteProductById(productId) {
  return deleteProductComplete(productId);
}

export async function registerProductViewInteraction(productId) {
  const { error } = await supabaseAdmin
    .from('interaccion')
    .insert([
      {
        tipo_interaccion: 'visualizacion',
        producto_id: productId,
        dispositivo: 'desktop',
        fecha_creacion: new Date().toISOString()
      }
    ]);

  return !error;
}

export async function incrementProductViewCounterDirectly(productId) {
  const { data: product, error: readError } = await supabaseAdmin
    .from('producto')
    .select('total_visualizaciones')
    .eq('id', productId)
    .maybeSingle();

  if (readError || !product) {
    return false;
  }

  const nextValue = Number(product.total_visualizaciones || 0) + 1;
  const { error: updateError } = await supabaseAdmin
    .from('producto')
    .update({
      total_visualizaciones: nextValue,
      fecha_ultima_interaccion: new Date().toISOString()
    })
    .eq('id', productId);

  return !updateError;
}
