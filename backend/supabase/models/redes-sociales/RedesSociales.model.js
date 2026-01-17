/**
 * =========================================
 * MODELO DE DATOS: REDES SOCIALES
 * =========================================
 * 
 * Define la estructura y operaciones para la entidad RedesSociales
 * en la base de datos PostgreSQL vía Supabase.
 * 
 * @module backend/models/RedesSociales.model
 * @description Modelo de datos para redes sociales de la empresa
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

export const TABLE_NAME = 'redes_sociales';

export const REDES_SOCIALES_COLUMNS = {
  ID: 'id',
  CREATED_AT: 'created_at',
  NOMBRE: 'nombre',
  LINK_RED: 'link_red',
  URL_ICONO: 'url_icono',
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todas las redes sociales
 * @param {Object} filters - Filtros opcionales
 * @param {number} filters.limit - Límite de resultados
 * @returns {Promise<Array>} Array de redes sociales
 */
export async function getAllRedesSociales(filters = {}) {
  console.log('🔸 [MODEL] getAllRedesSociales - filters:', filters);
  try {
    let query = supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .order(REDES_SOCIALES_COLUMNS.ID, { ascending: true });

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    console.log('🔸 [MODEL] Ejecutando query en tabla:', TABLE_NAME);
    const { data, error } = await query;
    
    if (error) {
      console.error('❌ [MODEL] Error en query:', error);
      throw error;
    }
    
    console.log('✅ [MODEL] Registros obtenidos:', data?.length || 0);
    if (data && data.length > 0) {
      data.forEach((r, idx) => {
        console.log(`  📋 ${idx + 1}:`, {
          id: r.id,
          nombre: r.nombre,
          link_red: r.link_red,
          url_icono: r.url_icono
        });
      });
    }
    
    return data || [];
  } catch (error) {
    console.error('❌ [MODEL] Error al obtener redes sociales:', error);
    throw error;
  }
}

/**
 * Obtener red social por ID
 * @param {number} id - ID de la red social
 * @returns {Promise<Object>} Datos de la red social
 */
export async function getRedSocialById(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(REDES_SOCIALES_COLUMNS.ID, id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener red social:', error);
    throw error;
  }
}

/**
 * Crear nueva red social
 * @param {Object} redSocialData - Datos de la red social
 * @param {string} redSocialData.nombre - Nombre de la red social
 * @param {string} redSocialData.link_red - URL de la red social
 * @param {string} redSocialData.url_icono - URL del icono
 * @returns {Promise<Object>} Red social creada
 */
export async function createRedSocial(redSocialData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(redSocialData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear red social:', error);
    throw error;
  }
}

/**
 * Actualizar red social
 * @param {number} id - ID de la red social
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<Object>} Red social actualizada
 */
export async function updateRedSocial(id, updates) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update(updates)
      .eq(REDES_SOCIALES_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar red social:', error);
    throw error;
  }
}

/**
 * Eliminar red social
 * @param {number} id - ID de la red social
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export async function deleteRedSocial(id) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(REDES_SOCIALES_COLUMNS.ID, id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar red social:', error);
    throw error;
  }
}

// Exportar objeto con todos los métodos
export default {
  getAll: getAllRedesSociales,
  getById: getRedSocialById,
  create: createRedSocial,
  update: updateRedSocial,
  delete: deleteRedSocial,
};
