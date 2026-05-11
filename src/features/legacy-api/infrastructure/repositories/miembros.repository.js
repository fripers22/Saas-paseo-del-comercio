/**
 * Repository: Miembros de Organizaciones
 * Centraliza operaciones de base de datos para gestión de miembros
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
 * Obtener organización por ID
 * @param {number} organizacionId - ID de la organización
 * @returns {Promise<{success, data, error}>}
 */
export async function getOrganizacionById(organizacionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from('organizacion')
      .select('nombre, usuario_id')
      .eq('id', organizacionId)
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
 * Actualizar estado de miembro
 * @param {number} miembroId - ID del miembro
 * @param {string} nuevoEstado - Nuevo estado (aceptado, rechazado, etc)
 * @returns {Promise<{success, data, error}>}
 */
export async function updateMiembroEstado(miembroId, nuevoEstado) {
  try {
    const { data, error } = await supabaseAdmin
      .from('miembro_organizacion')
      .update({ estado: nuevoEstado })
      .eq('id', miembroId)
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
