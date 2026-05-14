/**
 * =========================================
 * MODELO DE DATOS: EQUIPO MARKETING
 * =========================================
 * 
 * Define CRUD para miembros del equipo de marketing
 * 
 * @module backend/models/equipo_marketing/EquipoMarketing.model
 * @author Comercio en Santander
 * @created 2026-03-12
 */

import { supabaseClient, supabaseAdmin } from '../../config/supabase.client.config.js';

export const TABLE_NAME = 'equipo_marketing';

export const EQUIPO_MARKETING_COLUMNS = {
  ID: 'id',
  NOMBRE: 'nombre',
  ROL: 'rol',
  FUNCION: 'funcion',
  FOTO_URL: 'foto_url',
  ACTIVO: 'activo',
  POSICION_ORDEN: 'posicion_orden',
  CREADO_EN: 'creado_en',
  ACTUALIZADO_EN: 'actualizado_en',
};

/**
 * Obtener todos los miembros activos
 */
export async function getAllMiembros(filters = {}) {
  try {
    // Usar admin para lecturas server-side y evitar bloqueos por RLS
    let query = supabaseAdmin.from(TABLE_NAME).select('*');

    // Solo traer activos por defecto
    if (filters.includeInactive !== true) {
      query = query.eq(EQUIPO_MARKETING_COLUMNS.ACTIVO, true);
    }

    // Ordenar por posición
    const orderBy = filters.orderBy || EQUIPO_MARKETING_COLUMNS.POSICION_ORDEN;
    query = query.order(orderBy, { ascending: true });

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;
    if (error) {
      console.error('❌ [MODEL] Error de Supabase al obtener miembros:', error);
      throw error;
    }
    return data || [];
  } catch (error) {
    console.error('❌ [MODEL] Error al obtener miembros equipo marketing:', error);
    throw error;
  }
}

/**
 * Obtener miembro por ID
 */
export async function getMiembroById(id) {
  try {
    // Usar admin para lecturas server-side y evitar bloqueos por RLS
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(EQUIPO_MARKETING_COLUMNS.ID, id)
      .maybeSingle();

    if (error) {
      console.error('❌ [MODEL] Error de Supabase al obtener miembro por ID:', error);
      throw error;
    }
    return data;
  } catch (error) {
    console.error('❌ [MODEL] Error al obtener miembro por ID:', error);
    throw error;
  }
}

/**
 * Crear nuevo miembro
 */
export async function createMiembro(miembroData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert({
        nombre: miembroData.nombre,
        rol: miembroData.rol,
        funcion: miembroData.funcion,
        foto_url: miembroData.foto_url,
        activo: miembroData.activo !== false,
        posicion_orden: miembroData.posicion_orden || 0,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear miembro:', error);
    throw error;
  }
}

/**
 * Actualizar miembro
 */
export async function updateMiembro(id, updates) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update({
        ...updates,
        actualizado_en: new Date().toISOString(),
      })
      .eq(EQUIPO_MARKETING_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar miembro:', error);
    throw error;
  }
}

/**
 * Eliminar miembro
 */
export async function deleteMiembro(id) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(EQUIPO_MARKETING_COLUMNS.ID, id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar miembro:', error);
    throw error;
  }
}

// Exportar como default y con alias
export default {
  getAllMiembros,
  getMiembroById,
  createMiembro,
  updateMiembro,
  deleteMiembro,
  getAll: getAllMiembros,
  getById: getMiembroById,
  create: createMiembro,
  update: updateMiembro,
  delete: deleteMiembro,
};
