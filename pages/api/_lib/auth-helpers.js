/**
 * =========================================
 * UTILIDADES DE AUTENTICACIÓN Y AUTORIZACIÓN
 * =========================================
 * Funciones helper para verificar permisos de usuario
 */

import { getAuth } from "@clerk/nextjs/server";
import { UsuarioModel } from "../../../backend/supabase/models/index.js";
import { ROLES_IDS } from "../../../backend/supabase/models/roles/Roles.model.js";

/**
 * Obtener usuario de Supabase por Clerk ID
 * @param {string} clerkUserId - ID de Clerk
 * @returns {Object|null} Usuario de Supabase
 */
export async function getUsuarioByClerkId(clerkUserId) {
  try {
    return await UsuarioModel.getUsuarioByClerkId(clerkUserId);
  } catch (error) {
    console.error("❌ Error obteniendo usuario:", error);
    return null;
  }
}

/**
 * Verificar si un usuario es administrador
 * @param {Object} req - Request de Next.js
 * @returns {Promise<boolean>}
 */
export async function isAdmin(req) {
  try {
    const { userId: clerkId } = getAuth(req);
    
    if (!clerkId) {
      return false;
    }

    const usuario = await getUsuarioByClerkId(clerkId);
    
    if (!usuario) {
      return false;
    }

    // Verificar si el usuario tiene rol de admin (ID = 1)
    return usuario.roles_id === ROLES_IDS.ADMIN;
  } catch (error) {
    console.error("❌ Error verificando rol admin:", error);
    return false;
  }
}

/**
 * Verificar si un usuario tiene un rol específico
 * @param {Object} req - Request de Next.js
 * @param {number} roleId - ID del rol requerido
 * @returns {Promise<boolean>}
 */
export async function hasRole(req, roleId) {
  try {
    const { userId: clerkId } = getAuth(req);
    
    if (!clerkId) {
      return false;
    }

    const usuario = await getUsuarioByClerkId(clerkId);
    
    if (!usuario) {
      return false;
    }

    return usuario.roles_id === roleId;
  } catch (error) {
    console.error("❌ Error verificando rol:", error);
    return false;
  }
}

/**
 * Verificar si un usuario es dueño de un recurso
 * @param {Object} req - Request de Next.js
 * @param {number} resourceOwnerId - ID del dueño del recurso
 * @returns {Promise<boolean>}
 */
export async function isResourceOwner(req, resourceOwnerId) {
  try {
    const { userId: clerkId } = getAuth(req);
    
    if (!clerkId) {
      return false;
    }

    const usuario = await getUsuarioByClerkId(clerkId);
    
    if (!usuario) {
      return false;
    }

    return usuario.id === resourceOwnerId;
  } catch (error) {
    console.error("❌ Error verificando ownership:", error);
    return false;
  }
}
