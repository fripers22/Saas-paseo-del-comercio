import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

const REVIEW_SELECT_FIELDS = `
  id,
  calificacion,
  comentario,
  fecha_creacion,
  usuario_id,
  usuario:usuario_id (
    nombre_completo,
    email
  )
`;

export async function findUserByClerkId(clerkUserId) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id, nombre_completo')
    .eq('clerk_user_id', clerkUserId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function findReviewByProductAndUser(productId, userId) {
  const { data, error } = await supabaseAdmin
    .from('valoracion_producto')
    .select('id, calificacion, comentario, fecha_creacion, usuario_id')
    .eq('producto_id', productId)
    .eq('usuario_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getReviewImagesByReviewId(reviewId) {
  const { data, error } = await supabaseAdmin
    .from('imagen_valoracion_producto')
    .select('id, url_imagen, activa, orden')
    .eq('valoracion_id', reviewId)
    .eq('activa', true)
    .order('orden', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function getPublishedReviewsByProduct(productId) {
  const { data, error } = await supabaseAdmin
    .from('valoracion_producto')
    .select(REVIEW_SELECT_FIELDS)
    .eq('producto_id', productId)
    .eq('estado_valoracion', 'publicado')
    .order('fecha_creacion', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getReviewImagesByReviewIds(reviewIds = []) {
  if (!Array.isArray(reviewIds) || reviewIds.length === 0) return [];

  const { data, error } = await supabaseAdmin
    .from('imagen_valoracion_producto')
    .select('valoracion_id, url_imagen, activa, orden')
    .in('valoracion_id', reviewIds)
    .eq('activa', true)
    .order('orden', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function getReviewById(reviewId) {
  const { data, error } = await supabaseAdmin
    .from('valoracion_producto')
    .select('*')
    .eq('id', reviewId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getReviewRatingsByProduct(productId) {
  const { data, error } = await supabaseAdmin
    .from('valoracion_producto')
    .select('calificacion')
    .eq('producto_id', productId)
    .eq('estado_valoracion', 'publicado');

  if (error) throw error;
  return data || [];
}

export async function getActiveReviewImageRecords(reviewId) {
  const { data, error } = await supabaseAdmin
    .from('imagen_valoracion_producto')
    .select('id, url_imagen')
    .eq('valoracion_id', reviewId)
    .eq('activa', true)
    .order('id', { ascending: true });

  if (error) throw error;
  return data || [];
}
