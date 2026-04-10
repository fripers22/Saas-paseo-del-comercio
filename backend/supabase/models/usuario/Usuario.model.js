/**
 * Obtener usuario por Email
 */
export async function getUsuarioByEmail(email) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(USUARIO_COLUMNS.EMAIL, email)
      .maybeSingle();

    if (error) {
      console.error('❌ Error al obtener usuario por Email:', error);
      throw error;
    }
    return data; // Retorna null si no existe
  } catch (error) {
    console.error('❌ Error al obtener usuario por Email:', error);
    throw error;
  }
}
/**
 * =========================================
 * MODELO DE DATOS: USUARIO
 * =========================================
 * 
 * Define la estructura y operaciones para la entidad Usuario
 * en la base de datos PostgreSQL vía Supabase.
 * 
 * @module backend/models/Usuario.model
 * @description Modelo de datos para usuarios del sistema
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { supabaseClient, supabaseAdmin } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

export const TABLE_NAME = 'usuario';

export const USUARIO_COLUMNS = {
  ID: 'id',
  CLERK_USER_ID: 'clerk_user_id',
  FIREBASE_USER_ID: 'firebase_user_id',
  NOMBRE_COMPLETO: 'nombre_completo',
  EMAIL: 'email',
  TELEFONO: 'telefono',
  FECHA_REGISTRO: 'fecha_registro',
  ULTIMO_LOGIN: 'ultimo_login',
  PERFIL_PUBLICO: 'perfil_publico',
  ROLES_ID: 'roles_id',
  ESTADO_USUARIO: 'estado_usuario',
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todos los usuarios
 */
export async function getAllUsuarios(filters = {}) {
  try {
    let query = supabaseClient.from(TABLE_NAME).select('*');

    if (filters.roles_id) {
      query = query.eq(USUARIO_COLUMNS.ROLES_ID, filters.roles_id);
    }

    if (filters.estado_usuario) {
      query = query.eq(USUARIO_COLUMNS.ESTADO_USUARIO, filters.estado_usuario);
    }

    const orderBy = filters.orderBy || USUARIO_COLUMNS.NOMBRE_COMPLETO;
    query = query.order(orderBy, { ascending: filters.orderDirection !== 'desc' });

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('❌ Error al obtener usuarios:', error);
    throw error;
  }
}

/**
 * Obtener usuario por ID
 */
export async function getUsuarioById(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(USUARIO_COLUMNS.ID, id)
      .maybeSingle();

    if (error) {
      console.error('❌ Error al obtener usuario por ID:', error);
      throw error;
    }
    
    return data; // Retorna null si no existe
  } catch (error) {
    console.error('❌ Error al obtener usuario:', error);
    throw error;
  }
}

/**
 * Obtener usuario por Clerk ID
 */
export async function getUsuarioByClerkId(clerkUserId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(USUARIO_COLUMNS.CLERK_USER_ID, clerkUserId)
      .maybeSingle();

    if (error) {
      console.error('❌ Error al obtener usuario por Clerk ID:', error);
      throw error;
    }
    
    return data; // Retorna null si no existe
  } catch (error) {
    console.error('❌ Error al obtener usuario por Clerk ID:', error);
    throw error;
  }
}

/**
 * Obtener usuario por Firebase ID
 */
export async function getUsuarioByFirebaseId(firebaseUserId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(USUARIO_COLUMNS.FIREBASE_USER_ID, firebaseUserId)
      .maybeSingle();

    if (error) {
      console.error('❌ Error al obtener usuario por Firebase ID:', error);
      throw error;
    }
    
    return data; // Retorna null si no existe
  } catch (error) {
    console.error('❌ Error al obtener usuario por Firebase ID:', error);
    throw error;
  }
}

/**
 * Obtener usuario por identificador de autenticación (Clerk/Firebase)
 */
export async function getUsuarioByAuthId({ clerkUserId, firebaseUserId, authUserId, authProvider } = {}) {
  const provider = typeof authProvider === 'string' ? authProvider.toLowerCase() : null;

  if (provider === 'clerk') {
    return getUsuarioByClerkId(clerkUserId || authUserId);
  }

  if (provider === 'firebase') {
    return getUsuarioByFirebaseId(firebaseUserId || authUserId);
  }

  // Fallback: intentar primero por IDs explícitos y luego por authUserId en ambos campos
  if (clerkUserId) {
    const byClerk = await getUsuarioByClerkId(clerkUserId);
    if (byClerk) return byClerk;
  }

  if (firebaseUserId) {
    const byFirebase = await getUsuarioByFirebaseId(firebaseUserId);
    if (byFirebase) return byFirebase;
  }

  if (authUserId) {
    const byClerk = await getUsuarioByClerkId(authUserId);
    if (byClerk) return byClerk;

    const byFirebase = await getUsuarioByFirebaseId(authUserId);
    if (byFirebase) return byFirebase;
  }

  return null;
}

/**
 * Crear nuevo usuario
 */
export async function createUsuario(userData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert(userData)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al crear usuario:', error);
    throw error;
  }
}

/**
 * Actualizar usuario
 */
export async function updateUsuario(id, updates) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update(updates)
      .eq(USUARIO_COLUMNS.ID, id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('❌ Error al actualizar usuario:', error);
    throw error;
  }
}

/**
 * Eliminar usuario
 */
export async function deleteUsuario(id) {
  try {
    const { error } = await supabaseClient
      .from(TABLE_NAME)
      .delete()
      .eq(USUARIO_COLUMNS.ID, id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('❌ Error al eliminar usuario:', error);
    throw error;
  }
}

// Exportar objeto con todos los métodos
export default {
  getAllUsuarios,
  getUsuarioById,
  getUsuarioByEmail,
  getUsuarioByClerkId,
  getUsuarioByFirebaseId,
  getUsuarioByAuthId,
  createUsuario,
  updateUsuario,
  deleteUsuario,
  // Alias para compatibilidad
  getAll: getAllUsuarios,
  getById: getUsuarioById,
  getByEmail: getUsuarioByEmail,
  getByClerkId: getUsuarioByClerkId,
  getByFirebaseId: getUsuarioByFirebaseId,
  getByAuthId: getUsuarioByAuthId,
  create: createUsuario,
  update: updateUsuario,
  delete: deleteUsuario,
};
