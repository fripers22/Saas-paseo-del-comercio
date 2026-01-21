/**
 * =========================================
 * MODELO DE DATOS: IMAGEN VALORACIÓN PRODUCTO
 * =========================================
 * 
 * Define la estructura y operaciones para las imágenes
 * adjuntas a las valoraciones de productos.
 * 
 * @module backend/models/ImagenValoracionProducto.model
 * @description Modelo de imágenes de valoraciones
 * @author Comercio en Santander
 * @created 2026-01-20
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'imagen_valoracion_producto';

export const IMAGEN_VALORACION_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  VALORACION_ID: 'valoracion_id',
  URL_IMAGEN: 'url_imagen',
  ORDEN: 'orden',
  ACTIVA: 'activa',
};

/**
 * Obtener imágenes de una valoración específica
 * @param {number} valoracionId - ID de la valoración
 * @returns {Promise<Array>} - Array de imágenes
 */
export async function getImagenesByValoracion(valoracionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_VALORACION_COLUMNS.VALORACION_ID, valoracionId)
      .eq(IMAGEN_VALORACION_COLUMNS.ACTIVA, true)
      .order(IMAGEN_VALORACION_COLUMNS.ORDEN, { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error obteniendo imágenes de valoración:', error);
    throw error;
  }
}

/**
 * Crear una nueva imagen de valoración
 * @param {Object} imagenData - Datos de la imagen
 * @returns {Promise<Object>} - Imagen creada
 */
export async function createImagenValoracion(imagenData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert([{
        [IMAGEN_VALORACION_COLUMNS.VALORACION_ID]: imagenData.valoracion_id,
        [IMAGEN_VALORACION_COLUMNS.URL_IMAGEN]: imagenData.url_imagen,
        [IMAGEN_VALORACION_COLUMNS.ORDEN]: imagenData.orden || 1,
        [IMAGEN_VALORACION_COLUMNS.ACTIVA]: true
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error creando imagen de valoración:', error);
    throw error;
  }
}

/**
 * Crear múltiples imágenes de valoración
 * @param {number} valoracionId - ID de la valoración
 * @param {Array<string>} urls - URLs de las imágenes
 * @returns {Promise<Array>} - Imágenes creadas
 */
export async function createMultipleImagenesValoracion(valoracionId, urls) {
  try {
    const imagenesData = urls.map((url, index) => ({
      [IMAGEN_VALORACION_COLUMNS.VALORACION_ID]: valoracionId,
      [IMAGEN_VALORACION_COLUMNS.URL_IMAGEN]: url,
      [IMAGEN_VALORACION_COLUMNS.ORDEN]: index + 1,
      [IMAGEN_VALORACION_COLUMNS.ACTIVA]: true
    }));

    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(imagenesData)
      .select();

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error creando múltiples imágenes de valoración:', error);
    throw error;
  }
}

/**
 * Desactivar imagen de valoración (borrado lógico)
 * @param {number} imagenId - ID de la imagen
 * @returns {Promise<Object>} - Imagen actualizada
 */
export async function deleteImagenValoracion(imagenId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update({ [IMAGEN_VALORACION_COLUMNS.ACTIVA]: false })
      .eq(IMAGEN_VALORACION_COLUMNS.ID, imagenId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error eliminando imagen de valoración:', error);
    throw error;
  }
}

/**
 * Obtener todas las imágenes de múltiples valoraciones
 * @param {Array<number>} valoracionIds - Array de IDs de valoraciones
 * @returns {Promise<Object>} - Objeto con imágenes agrupadas por valoracion_id
 */
export async function getImagenesByMultiplesValoraciones(valoracionIds) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .in(IMAGEN_VALORACION_COLUMNS.VALORACION_ID, valoracionIds)
      .eq(IMAGEN_VALORACION_COLUMNS.ACTIVA, true)
      .order(IMAGEN_VALORACION_COLUMNS.ORDEN, { ascending: true });

    if (error) throw error;

    // Agrupar por valoracion_id
    const grouped = {};
    (data || []).forEach(img => {
      if (!grouped[img.valoracion_id]) {
        grouped[img.valoracion_id] = [];
      }
      grouped[img.valoracion_id].push(img);
    });

    return grouped;
  } catch (error) {
    console.error('❌ Error obteniendo imágenes de múltiples valoraciones:', error);
    throw error;
  }
}

export default {
  getByValoracion: getImagenesByValoracion,
  create: createImagenValoracion,
  createMultiple: createMultipleImagenesValoracion,
  delete: deleteImagenValoracion,
  getByMultiples: getImagenesByMultiplesValoraciones
};
