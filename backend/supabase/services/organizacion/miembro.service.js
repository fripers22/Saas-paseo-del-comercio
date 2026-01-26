/**
 * =========================================
 * SERVICIO: MIEMBROS DE ORGANIZACIÓN
 * =========================================
 *
 * Servicio para gestionar miembros de organizaciones
 * Funciona como capa intermedia entre API y modelos
 *
 * @module backend/services/organizacion/miembro.service
 * @author Comercio en Santander
 * @created 2026-01-22
 */

import {
  getMiembrosByOrganizacion,
  getMiembroById,
  isEmailMemberOfOrganization,
  countActiveMembros,
  createMiembro,
  updateMiembro,
  deleteMiembro,
  aceptarInvitacion,
  rechazarInvitacion,
  ESTADO_MIEMBRO,
  ROL_MIEMBRO
} from '../../models/organizacion/MiembroOrganizacion.model.js';

// ========================================
// CONSTANTES
// ========================================

export const MAX_MEMBERS = 5;

// Re-exportar constantes del modelo
export { ESTADO_MIEMBRO, ROL_MIEMBRO };

// ========================================
// SERVICIOS DE MIEMBROS
// ========================================

/**
 * Obtener todos los miembros de una organización
 * @param {string} organizacionId - ID de la organización
 * @returns {Promise<Array>} Lista de miembros
 */
export async function obtenerMiembrosOrganizacion(organizacionId) {
  try {
    const miembros = await getMiembrosByOrganizacion(organizacionId);
    return miembros;
  } catch (error) {
    throw new Error('No fue posible obtener los miembros de la organización');
  }
}

/**
 * Obtener un miembro específico
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<Object>} Miembro
 */
export async function obtenerMiembro(miembroId) {
  try {
    const miembro = await getMiembroById(miembroId);
    if (!miembro) {
      throw new Error('Miembro no encontrado');
    }
    return miembro;
  } catch (error) {
    throw error;
  }
}

/**
 * Invitar nuevo miembro a la organización
 * @param {Object} datos - Datos del miembro a invitar
 * @returns {Promise<Object>} Miembro creado
 */
export async function invitarMiembro(datos) {
  try {
    // Validaciones
    if (!datos.organizacion_id) {
      throw new Error('Se requiere el ID de la organización');
    }

    if (!datos.email || !datos.nombre) {
      throw new Error('Email y nombre son obligatorios');
    }

    // Verificar límite de miembros
    const count = await countActiveMembros(datos.organizacion_id);
    if (count >= MAX_MEMBERS) {
      throw new Error(`Límite de ${MAX_MEMBERS} miembros alcanzado`);
    }

    // Verificar email duplicado
    const emailExiste = await isEmailMemberOfOrganization(datos.organizacion_id, datos.email);
    if (emailExiste) {
      throw new Error('Este email ya pertenece a la organización');
    }

    // Crear miembro
    const nuevoMiembro = await createMiembro({
      organizacion_id: datos.organizacion_id,
      usuario_id: datos.usuario_id || null,
      email: datos.email,
      nombre: datos.nombre,
      rol_id: datos.rol_id || ROL_MIEMBRO.CLIENTE,
      estado: ESTADO_MIEMBRO.PENDIENTE,
      invitado_por: datos.invitado_por || null
    });

    return nuevoMiembro;
  } catch (error) {
    throw error;
  }
}

/**
 * Actualizar información de un miembro
 * @param {string} miembroId - ID del miembro
 * @param {Object} actualizaciones - Campos a actualizar
 * @returns {Promise<Object>} Miembro actualizado
 */
export async function actualizarMiembro(miembroId, actualizaciones) {
  try {
    // Validar que el miembro exista
    await obtenerMiembro(miembroId);

    // Actualizar
    const miembroActualizado = await updateMiembro(miembroId, actualizaciones);
    return miembroActualizado;
  } catch (error) {
    throw error;
  }
}

/**
 * Eliminar un miembro de la organización
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<boolean>} True si se eliminó correctamente
 */
export async function eliminarMiembro(miembroId) {
  try {
    // Validar que el miembro exista
    await obtenerMiembro(miembroId);

    // Eliminar
    const resultado = await deleteMiembro(miembroId);
    return resultado;
  } catch (error) {
    throw error;
  }
}

/**
 * Aceptar invitación a la organización
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<Object>} Miembro actualizado
 */
export async function aceptarInvitacionMiembro(miembroId) {
  try {
    const miembroActualizado = await aceptarInvitacion(miembroId);
    return miembroActualizado;
  } catch (error) {
    throw error;
  }
}

/**
 * Rechazar invitación a la organización
 * @param {string} miembroId - ID del miembro
 * @returns {Promise<Object>} Miembro actualizado
 */
export async function rechazarInvitacionMiembro(miembroId) {
  try {
    const miembroActualizado = await rechazarInvitacion(miembroId);
    return miembroActualizado;
  } catch (error) {
    throw error;
  }
}

/**
 * Verificar si un email ya es miembro
 * @param {string} organizacionId - ID de la organización
 * @param {string} email - Email a verificar
 * @returns {Promise<boolean>} True si ya es miembro
 */
export async function verificarEmailMiembro(organizacionId, email) {
  try {
    return await isEmailMemberOfOrganization(organizacionId, email);
  } catch (error) {
    throw error;
  }
}

/**
 * Contar miembros activos
 * @param {string} organizacionId - ID de la organización
 * @returns {Promise<number>} Cantidad de miembros activos
 */
export async function contarMiembrosActivos(organizacionId) {
  try {
    return await countActiveMembros(organizacionId);
  } catch (error) {
    throw error;
  }
}

// Exportación por defecto
export default {
  obtenerMiembrosOrganizacion,
  obtenerMiembro,
  invitarMiembro,
  actualizarMiembro,
  eliminarMiembro,
  aceptarInvitacionMiembro,
  rechazarInvitacionMiembro,
  verificarEmailMiembro,
  contarMiembrosActivos,
  ESTADO_MIEMBRO,
  ROL_MIEMBRO,
  MAX_MEMBERS
};
