/**
 * =========================================
 * MODELO DE DATOS: CONTACTO EMPRESA
 * =========================================
 * 
 * Define la estructura y operaciones para la entidad ContactoEmpresa
 * en la base de datos PostgreSQL vía Supabase.
 * 
 * @module backend/models/ContactoEmpresa.model
 * @description Modelo de datos para contactos de la empresa
 * @author Comercio en Santander
 * @created 2026-01-16
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

export const TABLE_NAME = 'contactos_empresa';

export const CONTACTO_EMPRESA_COLUMNS = {
  ID: 'id',
  CREATED_AT: 'created_at',
  NOMBRE: 'nombre',
  VALOR: 'valor',
  URL_ICONO: 'url_icono',
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todos los contactos de empresa
 * @param {Object} filters - Filtros opcionales
 * @param {number} filters.limit - Límite de resultados
 * @returns {Promise<Array>} Array de contactos
 */
export async function getAllContactosEmpresa(filters = {}) {
  console.log('🔷 [MODEL] getAllContactosEmpresa - filters:', filters);
  try {
    let query = supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .order(CONTACTO_EMPRESA_COLUMNS.ID, { ascending: true });

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    console.log('🔷 [MODEL] Ejecutando query en tabla:', TABLE_NAME);
    const { data, error } = await query;
    
    if (error) {
      console.error('❌ [MODEL] Error en query:', error);
      throw error;
    }
    
    console.log('✅ [MODEL] Registros obtenidos:', data?.length || 0);
    if (data && data.length > 0) {
      data.forEach((c, idx) => {
        console.log(`  📋 ${idx + 1}:`, {
          id: c.id,
          nombre: c.nombre,
          valor: c.valor,
          url_icono: c.url_icono
        });
      });
    }
    
    return data || [];
  } catch (error) {
    console.error('❌ [MODEL] Error al obtener contactos empresa:', error);
    throw error;
  }
}

/**
 * Obtener contacto de empresa por ID
 * @param {number} id - ID del contacto
 * @returns {Promise<Object>} Datos del contacto
 */
export async function getContactoEmpresaById(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(CONTACTO_EMPRESA_COLUMNS.ID, id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener contacto empresa:', error);
    throw error;
  }
}

/**
 * Crear nuevo contacto de empresa
 * @param {Object} contactoData - Datos del contacto
 * @param {string} contactoData.nombre - Nombre del contacto
 * @param {string} contactoData.valor - Valor del contacto (email, teléfono, etc.)
 * @param {string} contactoData.url_icono - URL del icono
 * @returns {Promise<Object>} Contacto creado
 */
export async function createContactoEmpresa(contactoData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(contactoData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear contacto empresa:', error);
    throw error;
  }
}

/**
 * Actualizar contacto de empresa
 * @param {number} id - ID del contacto
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<Object>} Contacto actualizado
 */
export async function updateContactoEmpresa(id, updates) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update(updates)
      .eq(CONTACTO_EMPRESA_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar contacto empresa:', error);
    throw error;
  }
}

/**
 * Eliminar contacto de empresa
 * @param {number} id - ID del contacto
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export async function deleteContactoEmpresa(id) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(CONTACTO_EMPRESA_COLUMNS.ID, id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar contacto empresa:', error);
    throw error;
  }
}

// Exportar objeto con todos los métodos
export default {
  getAll: getAllContactosEmpresa,
  getById: getContactoEmpresaById,
  create: createContactoEmpresa,
  update: updateContactoEmpresa,
  delete: deleteContactoEmpresa,
};
