/**
 * =========================================
 * MODELO DE DATOS: PLAZOLETA
 * =========================================
 * 
 * Define la estructura y operaciones para la entidad Plazoleta
 * en la base de datos PostgreSQL vía Supabase.
 * 
 * @module backend/models/Plazoleta.model
 * @description Modelo de datos para plazoletas/ubicaciones
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

export const TABLE_NAME = 'plazoleta';

export const PLAZOLETA_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  NOMBRE: 'nombre',
  DESCRIPCION: 'descripcion',
  SLUG: 'slug',
  TIPO_UBICACION: 'tipo_ubicacion',
  CATEGORIA_PRINCIPAL_ID: 'categoria_principal_id',
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todas las plazoletas
 */
export async function getAllPlazoletas(filters = {}) {
  try {
    let query = supabaseAdmin.from(TABLE_NAME).select('*');

    if (filters.tipo_ubicacion) {
      query = query.eq(PLAZOLETA_COLUMNS.TIPO_UBICACION, filters.tipo_ubicacion);
    }

    query = query.order(PLAZOLETA_COLUMNS.NOMBRE, { ascending: true });

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener plazoletas:', error);
    throw error;
  }
}

/**
 * Obtener plazoleta por ID
 */
export async function getPlazoletaById(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(PLAZOLETA_COLUMNS.ID, id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener plazoleta:', error);
    throw error;
  }
}

/**
 * Crear nueva plazoleta
 */
export async function createPlazoleta(plazoletaData) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .insert(plazoletaData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear plazoleta:', error);
    throw error;
  }
}

/**
 * Actualizar plazoleta
 */
export async function updatePlazoleta(id, updates) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .update(updates)
      .eq(PLAZOLETA_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar plazoleta:', error);
    throw error;
  }
}

/**
 * Eliminar plazoleta
 */
export async function deletePlazoleta(id) {
  try {
    const { error } = await supabaseClient
      .from(TABLE_NAME)
      .delete()
      .eq(PLAZOLETA_COLUMNS.ID, id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar plazoleta:', error);
    throw error;
  }
}

// Exportar objeto con todos los métodos
export default {
  getAll: getAllPlazoletas,
  getById: getPlazoletaById,
  create: createPlazoleta,
  update: updatePlazoleta,
  delete: deletePlazoleta,
};
