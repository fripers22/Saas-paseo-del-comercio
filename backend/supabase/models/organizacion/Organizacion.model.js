/**
 * =========================================
 * MODELO DE DATOS: ORGANIZACIÓN
 * =========================================
 *
 * Define la estructura y operaciones para la entidad Organización
 * en la base de datos PostgreSQL vía Supabase.
 *
 * @module backend/models/organizacion/Organizacion.model
 * @description Modelo de datos para organizaciones (fundaciones, grupos, etc.)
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
export const TABLE_NAME = 'organizacion';

/**
 * Estructura de columnas de la tabla organizacion
 */
export const ORGANIZACION_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'created_at',
  ANFITRION_ID: 'anfitrion_id',
  NOMBRE: 'nombre',
  DESCRIPCION: 'descripcion',
  EMAIL_ANFITRION: 'email_anfitrion',
  TIPO: 'tipo',
  REDES_SOCIALES: 'organizacion_redes_sociales',
};

/**
 * Redes sociales permitidas (claves del JSONB)
 */
export const REDES_SOCIALES_PERMITIDAS = [
  'facebook',
  'instagram',
  'tiktok'
];

/**
 * Validar y normalizar redes sociales
 * @param {Object|null} redesSociales - Objeto con redes sociales
 * @returns {Object|null} Redes sociales validadas o null si está vacío
 */
export function validarYNormalizarRedesSociales(redesSociales) {
  if (!redesSociales || typeof redesSociales !== 'object') {
    return null;
  }

  const resultado = {};
  let tieneAlgunaRed = false;

  for (const red of REDES_SOCIALES_PERMITIDAS) {
    const valor = redesSociales[red];
    if (valor && typeof valor === 'string' && valor.trim().length > 0) {
      resultado[red] = valor.trim();
      tieneAlgunaRed = true;
    }
  }

  return tieneAlgunaRed ? resultado : null;
}

/**
 * Tipos de organización según el enum en la base de datos
 */
export const TIPO_ORGANIZACION = {
  FUNDACION: 'fundacion',
  ASOCIACION: 'asociacion',
  COOPERATIVA: 'cooperativa',
  EMPRESA: 'empresa',
  COMUNIDAD: 'comunidad',
  OTRO: 'otro',
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todas las organizaciones
 * @param {Object} filters - Filtros opcionales
 * @returns {Promise<Array>} Array de organizaciones
 */
export async function getAllOrganizaciones(filters = {}) {
  try {
    let query = supabaseAdmin.from(TABLE_NAME).select('*');

    // Aplicar filtros
    if (filters.tipo) {
      query = query.eq(ORGANIZACION_COLUMNS.TIPO, filters.tipo);
    }

    if (filters.anfitrion_id) {
      query = query.eq(ORGANIZACION_COLUMNS.ANFITRION_ID, filters.anfitrion_id);
    }

    // Ordenar por fecha de creación (más reciente primero)
    query = query.order(ORGANIZACION_COLUMNS.FECHA_CREACION, { ascending: false });

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (error) {
    throw error;
  }
}

/**
 * Obtener organización por ID
 * @param {number} id - ID de la organización
 * @returns {Promise<Object>} Organización
 */
export async function getOrganizacionById(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(ORGANIZACION_COLUMNS.ID, id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
}

/**
 * Obtener organización por nombre (búsqueda aproximada)
 * @param {string} nombre - Nombre de la organización
 * @returns {Promise<Array>} Array de organizaciones que coinciden
 */
export async function getOrganizacionByNombre(nombre) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .ilike(ORGANIZACION_COLUMNS.NOMBRE, `%${nombre}%`);

    if (error) throw error;
    return data || [];
  } catch (error) {
    throw error;
  }
}

/**
 * Obtener organizaciones por tipo
 * @param {string} tipo - Tipo de organización
 * @returns {Promise<Array>} Array de organizaciones del tipo especificado
 */
export async function getOrganizacionesByTipo(tipo) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(ORGANIZACION_COLUMNS.TIPO, tipo);

    if (error) throw error;
    return data || [];
  } catch (error) {
    throw error;
  }
}

/**
 * Obtener organizaciones por anfitrión
 * @param {number} anfitrionId - ID del anfitrión
 * @returns {Promise<Array>} Array de organizaciones del anfitrión
 */
export async function getOrganizacionesByAnfitrion(anfitrionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(ORGANIZACION_COLUMNS.ANFITRION_ID, anfitrionId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    throw error;
  }
}

/**
 * Crear nueva organización
 * @param {Object} organizacionData - Datos de la organización
 * @returns {Promise<Object>} Organización creada
 */
export async function createOrganizacion(organizacionData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(organizacionData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
}

/**
 * Actualizar organización
 * @param {number} id - ID de la organización
 * @param {Object} updates - Campos a actualizar
 * @returns {Promise<Object>} Organización actualizada
 */
export async function updateOrganizacion(id, updates) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update(updates)
      .eq(ORGANIZACION_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
}

/**
 * Eliminar organización
 * @param {number} id - ID de la organización
 * @returns {Promise<boolean>} True si se eliminó correctamente
 */
export async function deleteOrganizacion(id) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(ORGANIZACION_COLUMNS.ID, id);

    if (error) throw error;
    return true;
  } catch (error) {
    throw error;
  }
}

/**
 * Verificar si existe una organización por ID
 * @param {number} id - ID de la organización
 * @returns {Promise<boolean>} True si existe
 */
export async function existsOrganizacion(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('id')
      .eq(ORGANIZACION_COLUMNS.ID, id)
      .single();

    return !error && data !== null;
  } catch (error) {
    return false;
  }
}

/**
 * Verificar si un usuario (anfitrión) ya tiene una organización
 * @param {string} anfitrionId - ID del anfitrión
 * @returns {Promise<boolean>} True si ya tiene organización
 */
export async function hasOrganizacion(anfitrionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('id')
      .eq(ORGANIZACION_COLUMNS.ANFITRION_ID, anfitrionId)
      .limit(1);

    if (error) throw error;
    return data && data.length > 0;
  } catch (error) {
    return false;
  }
}

// =========================================
// EXPORTACIÓN
// =========================================

export default {
  getAll: getAllOrganizaciones,
  getById: getOrganizacionById,
  getByNombre: getOrganizacionByNombre,
  getByTipo: getOrganizacionesByTipo,
  getByAnfitrion: getOrganizacionesByAnfitrion,
  create: createOrganizacion,
  update: updateOrganizacion,
  delete: deleteOrganizacion,
  exists: existsOrganizacion,
  hasOrganizacion: hasOrganizacion,
  TABLE_NAME,
  COLUMNS: ORGANIZACION_COLUMNS,
  TIPOS: TIPO_ORGANIZACION,
};
