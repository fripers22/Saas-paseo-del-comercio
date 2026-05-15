/**
 * Repository: Imagenes
 * Centraliza todas las operaciones de base de datos relacionadas con imágenes
 */

import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

/**
 * Guardar imagen en Supabase
 * @param {string} tableName - Nombre de la tabla (imagen_productos, imagen_tienda, etc)
 * @param {Object} imageData - Datos de la imagen a insertar
 * @returns {Promise<{success, data, error}>}
 */
export async function saveImage(tableName, imageData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(tableName)
      .insert(imageData)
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
 * Actualizar imagen en Supabase
 * @param {string} tableName - Nombre de la tabla
 * @param {number} imageId - ID de la imagen
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<{success, data, error}>}
 */
export async function updateImage(tableName, imageId, updates) {
  try {
    const { data, error } = await supabaseAdmin
      .from(tableName)
      .update(updates)
      .eq('id', imageId)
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
