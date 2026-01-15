/**
 * =========================================
 * MODELO DE DATOS: CATEGORÍA
 * =========================================
 * 
 * Define la estructura y operaciones para la entidad Categoría
 * en la base de datos PostgreSQL vía Supabase.
 * 
 * @module backend/models/Categoria.model
 * @description Modelo de datos para categorías de productos y tiendas
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { supabaseClient } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

export const TABLE_NAME = 'categoria';

export const CATEGORIA_COLUMNS = {
  ID: 'id',
  FECHA_CREACION: 'fecha_creacion',
  NOMBRE: 'nombre',
  DESCRIPCION: 'descripcion',
  ACTIVA: 'activa',
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todas las categorías
 */
export async function getAllCategorias(filters = {}) {
  try {
    let query = supabaseClient.from(TABLE_NAME).select('*');

    if (filters.activa !== undefined) {
      query = query.eq(CATEGORIA_COLUMNS.ACTIVA, filters.activa);
    }

    query = query.order(CATEGORIA_COLUMNS.NOMBRE, { ascending: true });

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener categorías:', error);
    throw error;
  }
}

/**
 * Obtener categoría por ID
 */
export async function getCategoriaById(id) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .select('*')
      .eq(CATEGORIA_COLUMNS.ID, id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener categoría:', error);
    throw error;
  }
}

/**
 * Crear nueva categoría
 */
export async function createCategoria(categoriaData) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .insert(categoriaData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear categoría:', error);
    throw error;
  }
}

/**
 * Actualizar categoría
 */
export async function updateCategoria(id, updates) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .update(updates)
      .eq(CATEGORIA_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar categoría:', error);
    throw error;
  }
}

/**
 * Eliminar categoría
 */
export async function deleteCategoria(id) {
  try {
    const { error } = await supabaseClient
      .from(TABLE_NAME)
      .delete()
      .eq(CATEGORIA_COLUMNS.ID, id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar categoría:', error);
    throw error;
  }
}

// Exportar objeto con todos los métodos
export default {
  getAll: getAllCategorias,
  getById: getCategoriaById,
  create: createCategoria,
  update: updateCategoria,
  delete: deleteCategoria,
};
