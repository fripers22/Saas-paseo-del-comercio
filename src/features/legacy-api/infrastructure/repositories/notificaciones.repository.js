/**
 * Repository: Notificaciones
 * Centraliza operaciones de base de datos para gestión de notificaciones
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

/**
 * Obtener usuario por Clerk ID
 * @param {string} clerkUserId - ID de Clerk del usuario
 * @returns {Promise<{success, data, error}>}
 */
export async function getUserByClerkId(clerkUserId) {
  try {
    const { data, error } = await supabaseAdmin
      .from('usuario')
      .select('id')
      .eq('clerk_user_id', clerkUserId)
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Actualizar notificación (marcar como leída, etc)
 * @param {number} notificacionId - ID de la notificación
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<{success, data, error}>}
 */
export async function updateNotificacion(notificacionId, updates) {
  try {
    const { data, error } = await supabaseAdmin
      .from('notificacion')
      .update(updates)
      .eq('id', notificacionId)
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Eliminar notificación
 * @param {number} notificacionId - ID de la notificación
 * @returns {Promise<{success, error}>}
 */
export async function deleteNotificacion(notificacionId) {
  try {
    const { error } = await supabaseAdmin
      .from('notificacion')
      .delete()
      .eq('id', notificacionId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
