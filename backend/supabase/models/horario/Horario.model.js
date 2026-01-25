/**
 * =========================================
 * MODELO DE DATOS: HORARIO
 * =========================================
 * 
 * Define la estructura y operaciones para la entidad Horario
 * en la base de datos PostgreSQL vía Supabase.
 * 
 * @module backend/models/Horario.model
 * @description Modelo de datos para horarios de tiendas
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

export const TABLE_NAME = 'horario';

export const HORARIO_COLUMNS = {
  ID_HORARIO: 'id_horario',
  FECHA_CREACION: 'fecha_creacion',
  TIENDA_ID: 'tienda_id',
  DIA_SEMANA: 'dia_semana',
  APERTURA: 'apertura',
  CIERRE: 'cierre',
  CERRADO: 'cerrado',
  FECHA_ESPECIFICA: 'fecha_especifica',
  TIPO_HORARIO: 'tipo_horario',
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todos los horarios
 */
export async function getAllHorarios(filters = {}) {
  try {
    let query = supabaseAdmin.from(TABLE_NAME).select('*');

    if (filters.tienda_id) {
      query = query.eq(HORARIO_COLUMNS.TIENDA_ID, filters.tienda_id);
    }

    if (filters.dia_semana !== undefined) {
      query = query.eq(HORARIO_COLUMNS.DIA_SEMANA, filters.dia_semana);
    }

    if (filters.tipo_horario) {
      query = query.eq(HORARIO_COLUMNS.TIPO_HORARIO, filters.tipo_horario);
    }

    query = query.order(HORARIO_COLUMNS.DIA_SEMANA, { ascending: true });

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener horarios:', error);
    throw error;
  }
}

/**
 * Obtener horarios de una tienda
 */
export async function getHorariosByTienda(tiendaId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(HORARIO_COLUMNS.TIENDA_ID, tiendaId)
      .order(HORARIO_COLUMNS.DIA_SEMANA, { ascending: true });

    if (error) {
      throw error;
    }
    
    return data || [];
  } catch (error) {
    console.error('❌ Error en getHorariosByTienda:', error);
    throw error;
  }
}

/**
 * Crear nuevo horario
 */
export async function createHorario(horarioData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(horarioData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear horario:', error);
    throw error;
  }
}

/**
 * Actualizar horario
 */
export async function updateHorario(id, updates) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .update(updates)
      .eq(HORARIO_COLUMNS.ID_HORARIO, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar horario:', error);
    throw error;
  }
}

/**
 * Eliminar horario
 */
export async function deleteHorario(id) {
  try {
    const { error } = await supabaseClient
      .from(TABLE_NAME)
      .delete()
      .eq(HORARIO_COLUMNS.ID_HORARIO, id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar horario:', error);
    throw error;
  }
}

// Exportar objeto con todos los métodos
export default {
  getAll: getAllHorarios,
  getByTienda: getHorariosByTienda,
  create: createHorario,
  update: updateHorario,
  delete: deleteHorario,
};
