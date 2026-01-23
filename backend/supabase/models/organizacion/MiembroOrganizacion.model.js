/**
 * =========================================
 * MODELO DE DATOS: MIEMBROS DE ORGANIZACIÓN
 * =========================================
 *
 * Define la estructura y operaciones para los miembros de una organización
 * en la base de datos PostgreSQL vía Supabase.
 *
 * @module backend/models/organizacion/MiembroOrganizacion.model
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import { supabaseAdmin } from '../../config/supabase.client.config.js';

// =========================================
// DEFINICIÓN DEL MODELO
// =========================================

/**
 * Nombre de la tabla en la base de datos
 */
export const TABLE_NAME = 'miembros_organizacion';

/**
 * Estructura de columnas de la tabla miembros_organizacion
 */
export const MIEMBRO_COLUMNS = {
  ID: 'id',
  ORGANIZACION_ID: 'organizacion_id',
  USUARIO_ID: 'usuario_id',
  EMAIL: 'email',
  NOMBRE: 'nombre',
  ROL_ID: 'rol_id',
  ESTADO: 'estado',
  FECHA_INVITACION: 'fecha_invitacion',
  FECHA_ACEPTACION: 'fecha_aceptacion',
  INVITADO_POR: 'invitado_por'
};

/**
 * Estados de miembros
 */
export const ESTADO_MIEMBRO = {
  ACTIVO: 'Activo',
  PENDIENTE: 'Pendiente',
  RECHAZADO: 'Rechazado'
};

/**
 * Roles de miembros
 */
export const ROL_MIEMBRO = {
  CLIENTE: 1,
  EMPRENDEDOR: 5
};

// =========================================
// OPERACIONES DE BASE DE DATOS
// =========================================

/**
 * Obtener todos los miembros de una organización
 * @param {string} organizacionId - ID de la organización
 * @returns {Promise<Array>} Array de miembros
 */
export async function getMiembrosByOrganizacion(organizacionId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(MIEMBRO_COLUMNS.ORGANIZACION_ID, organizacionId)
      .order(MIEMBRO_COLUMNS.FECHA_INVITACION, { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    throw error;
  }
}

/**
 * Obtener un miembro específico por ID
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<Object>} Miembro
 */
export async function getMiembroById(miembroId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*')
      .eq(MIEMBRO_COLUMNS.ID, miembroId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
}

/**
 * Verificar si un email ya es miembro de la organización
 * @param {string} organizacionId - ID de la organización
 * @param {string} email - Email a verificar
 * @returns {Promise<boolean>} True si ya es miembro
 */
export async function isEmailMemberOfOrganization(organizacionId, email) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('id')
      .eq(MIEMBRO_COLUMNS.ORGANIZACION_ID, organizacionId)
      .eq(MIEMBRO_COLUMNS.EMAIL, email.toLowerCase())
      .maybeSingle();

    if (error) throw error;
    return !!data;
  } catch (error) {
    throw error;
  }
}

/**
 * Contar miembros activos de una organización
 * @param {string} organizacionId - ID de la organización
 * @returns {Promise<number>} Cantidad de miembros activos
 */
export async function countActiveMembros(organizacionId) {
  try {
    const { count, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .select('*', { count: 'exact', head: true })
      .eq(MIEMBRO_COLUMNS.ORGANIZACION_ID, organizacionId)
      .eq(MIEMBRO_COLUMNS.ESTADO, ESTADO_MIEMBRO.ACTIVO);

    if (error) throw error;
    return count || 0;
  } catch (error) {
    throw error;
  }
}

/**
 * Crear un nuevo miembro (invitación)
 * @param {Object} miembroData - Datos del miembro
 * @returns {Promise<Object>} Miembro creado
 */
export async function createMiembro(miembroData) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .insert({
        [MIEMBRO_COLUMNS.ORGANIZACION_ID]: miembroData.organizacion_id,
        [MIEMBRO_COLUMNS.USUARIO_ID]: miembroData.usuario_id || null,
        [MIEMBRO_COLUMNS.EMAIL]: miembroData.email.toLowerCase(),
        [MIEMBRO_COLUMNS.NOMBRE]: miembroData.nombre,
        [MIEMBRO_COLUMNS.ROL_ID]: miembroData.rol_id,
        [MIEMBRO_COLUMNS.ESTADO]: miembroData.estado || ESTADO_MIEMBRO.PENDIENTE,
        [MIEMBRO_COLUMNS.FECHA_INVITACION]: new Date().toISOString(),
        [MIEMBRO_COLUMNS.INVITADO_POR]: miembroData.invitado_por
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
}

/**
 * Actualizar un miembro
 * @param {string} miembroId - ID del miembro
 * @param {Object} updates - Campos a actualizar
 * @returns {Promise<Object>} Miembro actualizado
 */
export async function updateMiembro(miembroId, updates) {
  try {
    const allowedUpdates = {};
    
    // Solo permitir actualizar ciertos campos
    if (updates.rol_id !== undefined) allowedUpdates[MIEMBRO_COLUMNS.ROL_ID] = updates.rol_id;
    if (updates.estado !== undefined) allowedUpdates[MIEMBRO_COLUMNS.ESTADO] = updates.estado;
    if (updates.nombre !== undefined) allowedUpdates[MIEMBRO_COLUMNS.NOMBRE] = updates.nombre;
    if (updates.fecha_aceptacion !== undefined) allowedUpdates[MIEMBRO_COLUMNS.FECHA_ACEPTACION] = updates.fecha_aceptacion;

    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update(allowedUpdates)
      .eq(MIEMBRO_COLUMNS.ID, miembroId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
}

/**
 * Eliminar un miembro de la organización
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<boolean>} True si se eliminó correctamente
 */
export async function deleteMiembro(miembroId) {
  try {
    const { error } = await supabaseAdmin
      .from(TABLE_NAME)
      .delete()
      .eq(MIEMBRO_COLUMNS.ID, miembroId);

    if (error) throw error;
    return true;
  } catch (error) {
    throw error;
  }
}

/**
 * Aceptar invitación (cambiar estado a Activo)
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<Object>} Miembro actualizado
 */
export async function aceptarInvitacion(miembroId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update({
        [MIEMBRO_COLUMNS.ESTADO]: ESTADO_MIEMBRO.ACTIVO,
        [MIEMBRO_COLUMNS.FECHA_ACEPTACION]: new Date().toISOString()
      })
      .eq(MIEMBRO_COLUMNS.ID, miembroId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
}

/**
 * Rechazar invitación
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<Object>} Miembro actualizado
 */
export async function rechazarInvitacion(miembroId) {
  try {
    const { data, error } = await supabaseAdmin
      .from(TABLE_NAME)
      .update({
        [MIEMBRO_COLUMNS.ESTADO]: ESTADO_MIEMBRO.RECHAZADO
      })
      .eq(MIEMBRO_COLUMNS.ID, miembroId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    throw error;
  }
}
