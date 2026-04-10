/**
 * =========================================
 * MODELO DE DATOS: ROLES
 * =========================================
 * 
 * Define la estructura y operaciones para la entidad Roles
 * en la base de datos PostgreSQL vía Supabase.
 * 
 * @module backend/models/Roles.model
 * @description Modelo de datos para roles de usuarios
 * @author Comercio en Santander
 * @created 2026-01-17
 */

import { supabaseClient, supabaseAdmin } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

export const TABLE_NAME = 'roles';

export const ROLES_COLUMNS = {
  ID: 'id',
  CREATED_AT: 'created_at',
  ROL: 'rol',
};

// =========================================
// TIPOS DE ROLES (ENUM tipo_rol)
// =========================================

export const TIPOS_ROL = {
  ADMIN: 'admin',
  PROPIETARIO: 'propietario',
  CLIENTE: 'cliente',
  EMPRENDEDOR: 'emprendedor',
};

// =========================================
// IDs DE ROLES (basados en base de datos)
// =========================================
// ESTRUCTURA:
// ID 1 = cliente (usuarios normales)
// ID 3 = propietario (dueños de tiendas físicas)
// ID 4 = admin (administradores del sistema) ← NUEVO
// ID 5 = emprendedor (vendedores con tienda virtual)

export const ROLES_IDS = {
  ADMIN: 4,          // 🔴 Acceso total al sistema (administrador)
  CLIENTE: 1,        // Usuario regular (solo compras)
  PROPIETARIO: 3,    // Dueño de tienda física
  EMPRENDEDOR: 5,    // Vendedor con tienda virtual
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todos los roles
 */
export async function getAllRoles() {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .order(ROLES_COLUMNS.ID);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener roles:', error);
    throw error;
  }
}

/**
 * Obtener rol por ID
 */
export async function getRolById(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(ROLES_COLUMNS.ID, id)
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener rol:', error);
    throw error;
  }
}

/**
 * Obtener rol por tipo
 */
export async function getRolByTipo(tipo) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(ROLES_COLUMNS.ROL, tipo)
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al obtener rol por tipo:', error);
    throw error;
  }
}

/**
 * Crear nuevo rol
 */
export async function createRol(rolData) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .insert(rolData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear rol:', error);
    throw error;
  }
}

/**
 * Actualizar rol
 */
export async function updateRol(id, updates) {
  try {
    const { data, error } = await supabaseClient
      .from(TABLE_NAME)
      .update(updates)
      .eq(ROLES_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar rol:', error);
    throw error;
  }
}

/**
 * Eliminar rol
 */
export async function deleteRol(id) {
  try {
    const { error } = await supabaseClient
      .from(TABLE_NAME)
      .delete()
      .eq(ROLES_COLUMNS.ID, id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar rol:', error);
    throw error;
  }
}

// Exportar objeto con todos los métodos
export default {
  getAllRoles,
  getRolById,
  getRolByTipo,
  createRol,
  updateRol,
  deleteRol,
  // Alias para compatibilidad
  getAll: getAllRoles,
  getById: getRolById,
  getByTipo: getRolByTipo,
  create: createRol,
  update: updateRol,
  delete: deleteRol,
  TIPOS: TIPOS_ROL,
};
