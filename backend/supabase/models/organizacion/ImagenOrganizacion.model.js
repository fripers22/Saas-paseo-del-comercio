/**
 * =========================================
 * MODELO DE DATOS: IMAGEN ORGANIZACIÓN
 * =========================================
 *
 * Define la estructura y operaciones para la entidad ImagenOrganizacion
 * en la base de datos PostgreSQL vía Supabase.
 *
 * @module backend/models/organizacion/ImagenOrganizacion.model
 * @description Modelo de datos para imágenes de organizaciones
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

/**
 * Nombre de la tabla en la base de datos
 */
export const TABLE_NAME = 'imagen_organizacion';

/**
 * Estructura de columnas de la tabla imagen_organizacion
 */
export const IMAGEN_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'created_at',
  URL_IMAGEN: 'url_imagen',
  TIPO_IMAGEN: 'tipo_imagen',
  ALT: 'alt',
  ORGANIZACION_ID: 'organizacion_id',
};

/**
 * Tipos de imagen según el enum en la base de datos
 */
export const TIPO_IMAGEN = {
  BANNER: 'banner',
  LOGO: 'logo',
  FACHADA: 'fachada',
  INTERIOR: 'interior',
  OTRO: 'otro',
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todas las imágenes de una organización
 * @param {number} organizacionId - ID de la organización
 * @returns {Promise<Array>} Array de imágenes
 */
export async function getImagenesByOrganizacion(organizacionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_COLUMNS.ORGANIZACION_ID, organizacionId)
      .order(IMAGEN_COLUMNS.FECHA_CREACION, { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener imágenes de organización:', error);
    throw error;
  }
}

/**
 * Obtener imagen por ID
 * @param {number} id - ID de la imagen
 * @returns {Promise<Object>} Imagen
 */
export async function getImagenById(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_COLUMNS.ID, id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener imagen:', error);
    throw error;
  }
}

/**
 * Obtener imágenes por tipo
 * @param {number} organizacionId - ID de la organización
 * @param {string} tipoImagen - Tipo de imagen
 * @returns {Promise<Array>} Array de imágenes del tipo especificado
 */
export async function getImagenesByTipo(organizacionId, tipoImagen) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_COLUMNS.ORGANIZACION_ID, organizacionId)
      .eq(IMAGEN_COLUMNS.TIPO_IMAGEN, tipoImagen)
      .order(IMAGEN_COLUMNS.FECHA_CREACION, { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener imágenes por tipo:', error);
    throw error;
  }
}

/**
 * Obtener imagen principal (logo) de una organización
 * @param {number} organizacionId - ID de la organización
 * @returns {Promise<Object|null>} Imagen logo o null si no existe
 */
export async function getLogoOrganizacion(organizacionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_COLUMNS.ORGANIZACION_ID, organizacionId)
      .eq(IMAGEN_COLUMNS.TIPO_IMAGEN, TIPO_IMAGEN.LOGO)
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
    return data || null;
  } catch (error) {
    console.error('❌ Error al obtener logo de organización:', error);
    return null;
  }
}

/**
 * Obtener imagen banner de una organización
 * @param {number} organizacionId - ID de la organización
 * @returns {Promise<Object|null>} Imagen banner o null si no existe
 */
export async function getBannerOrganizacion(organizacionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(IMAGEN_COLUMNS.ORGANIZACION_ID, organizacionId)
      .eq(IMAGEN_COLUMNS.TIPO_IMAGEN, TIPO_IMAGEN.BANNER)
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data || null;
  } catch (error) {
    console.error('❌ Error al obtener banner de organización:', error);
    return null;
  }
}

/**
 * Crear nueva imagen de organización
 * @param {Object} imagenData - Datos de la imagen
 * @returns {Promise<Object>} Imagen creada
 */
export async function createImagenOrganizacion(imagenData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(imagenData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear imagen de organización:', error);
    throw error;
  }
}

/**
 * Crear múltiples imágenes de organización
 * @param {Array} imagenesData - Array de datos de imágenes
 * @returns {Promise<Array>} Imágenes creadas
 */
export async function createImagenesOrganizacion(imagenesData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(imagenesData)
      .select();

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al crear múltiples imágenes de organización:', error);
    throw error;
  }
}

/**
 * Actualizar imagen de organización
 * @param {number} id - ID de la imagen
 * @param {Object} updates - Campos a actualizar
 * @returns {Promise<Object>} Imagen actualizada
 */
export async function updateImagenOrganizacion(id, updates) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update(updates)
      .eq(IMAGEN_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar imagen de organización:', error);
    throw error;
  }
}

/**
 * Eliminar imagen de organización
 * @param {number} id - ID de la imagen
 * @returns {Promise<boolean>} True si se eliminó correctamente
 */
export async function deleteImagenOrganizacion(id) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(IMAGEN_COLUMNS.ID, id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar imagen de organización:', error);
    throw error;
  }
}

/**
 * Eliminar todas las imágenes de una organización
 * @param {number} organizacionId - ID de la organización
 * @returns {Promise<boolean>} True si se eliminaron correctamente
 */
export async function deleteAllImagenesByOrganizacion(organizacionId) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(IMAGEN_COLUMNS.ORGANIZACION_ID, organizacionId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar imágenes de organización:', error);
    throw error;
  }
}

/**
 * Verificar si existe una imagen por ID
 * @param {number} id - ID de la imagen
 * @returns {Promise<boolean>} True si existe
 */
export async function existsImagen(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('id')
      .eq(IMAGEN_COLUMNS.ID, id)
      .single();

    return !error && data !== null;
  } catch (error) {
    console.error('❌ Error al verificar existencia de imagen:', error);
    return false;
  }
}

// =========================================
// EXPORTACIÓN
// =========================================

export default {
  getByOrganizacion: getImagenesByOrganizacion,
  getById: getImagenById,
  getByTipo: getImagenesByTipo,
  getLogo: getLogoOrganizacion,
  getBanner: getBannerOrganizacion,
  create: createImagenOrganizacion,
  createMultiple: createImagenesOrganizacion,
  update: updateImagenOrganizacion,
  delete: deleteImagenOrganizacion,
  deleteAllByOrganizacion: deleteAllImagenesByOrganizacion,
  exists: existsImagen,
  TABLE_NAME,
  COLUMNS: IMAGEN_COLUMNS,
  TIPOS: TIPO_IMAGEN,
};
