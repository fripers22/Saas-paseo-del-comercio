import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

export async function createProductReview(productId, userId, rating, comment) {
  const { data, error } = await supabaseAdmin
    .from('valoracion_producto')
    .insert([
      {
        producto_id: productId,
        usuario_id: userId,
        calificacion: rating,
        comentario: comment,
        estado_valoracion: 'publicado'
      }
    ])
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

export async function updateProductReview(reviewId, rating, comment) {
  const { data, error } = await supabaseAdmin
    .from('valoracion_producto')
    .update({
      calificacion: rating,
      comentario: comment,
      fecha_creacion: new Date().toISOString()
    })
    .eq('id', reviewId)
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

export async function insertProductReviewImage(reviewId, imageUrl, order = 1) {
  const { data, error } = await supabaseAdmin
    .from('imagen_valoracion_producto')
    .insert({
      valoracion_id: reviewId,
      url_imagen: imageUrl,
      activa: true,
      orden: order
    })
    .select('id')
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProductReviewImageById(imageId) {
  const { error } = await supabaseAdmin
    .from('imagen_valoracion_producto')
    .delete()
    .eq('id', imageId);

  if (error) throw error;
}

export async function updateProductReviewStats(productId, averageRating, totalReviews) {
  const { error } = await supabaseAdmin
    .from('producto')
    .update({
      calificacion_promedio: averageRating,
      total_valoracion: totalReviews
    })
    .eq('id', productId);

  if (error) throw error;
}
