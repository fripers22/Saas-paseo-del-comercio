import { supabaseAdmin } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'usuario_verificacion_legal';

export const VERIFICATION_STATUS = {
  PENDIENTE: 'pendiente',
  APROBADO: 'aprobado',
  RECHAZADO: 'rechazado',
};

export async function getByUsuarioId(usuarioId) {
  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .select('*')
    .eq('usuario_id', usuarioId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getByClerkUserId(clerkUserId) {
  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .select('*')
    .eq('clerk_user_id', clerkUserId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createOrUpdate(payload) {
  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .upsert(payload, { onConflict: 'usuario_id' })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function listAll(filters = {}) {
  let query = supabaseAdmin
    .from(TABLE_NAME)
    .select('*')
    .order('updated_at', { ascending: false });

  if (filters.estado_verificacion) {
    query = query.eq('estado_verificacion', filters.estado_verificacion);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function reviewByUsuarioId(usuarioId, reviewData) {
  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .update(reviewData)
    .eq('usuario_id', usuarioId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export default {
  getByUsuarioId,
  getByClerkUserId,
  createOrUpdate,
  listAll,
  reviewByUsuarioId,
  STATUS: VERIFICATION_STATUS,
};
