/**
 * =========================================
 * MIDDLEWARE DE AUTENTICACIÓN Y AUTORIZACIÓN
 * =========================================
 * Sistema centralizado de control de acceso para API routes
 */

import { getAuth } from "@clerk/nextjs/server";
import { isAdmin, hasRole, isResourceOwner } from "@/pages/api/_lib/auth-helpers.js";

/**
 * Middleware: Requiere autenticación (usuario logueado)
 * @param {Function} handler - Handler de la API
 * @returns {Function} Handler protegido
 */
export function requireAuth(handler) {
  return async (req, res) => {
    try {
      const { userId } = getAuth(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: "No autenticado",
          message: "Debes iniciar sesión para acceder a este recurso",
        });
      }

      // Usuario autenticado, continuar con el handler
      return await handler(req, res);
    } catch (error) {
      console.error("❌ Error en middleware requireAuth:", error);
      return res.status(500).json({
        success: false,
        error: "Error del servidor",
        message: "Error al verificar autenticación",
      });
    }
  };
}

/**
 * Middleware: Requiere rol específico
 * @param {Function} handler - Handler de la API
 * @param {number} roleId - ID del rol requerido (1=admin, 2=cliente, etc.)
 * @returns {Function} Handler protegido
 */
export function requireRole(handler, roleId) {
  return async (req, res) => {
    try {
      const { userId } = getAuth(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: "No autenticado",
          message: "Debes iniciar sesión",
        });
      }

      const tieneRol = await hasRole(req, roleId);

      if (!tieneRol) {
        return res.status(403).json({
          success: false,
          error: "Acceso denegado",
          message: "No tienes permisos para realizar esta acción",
        });
      }

      // Usuario con rol correcto, continuar
      return await handler(req, res);
    } catch (error) {
      console.error("❌ Error en middleware requireRole:", error);
      return res.status(500).json({
        success: false,
        error: "Error del servidor",
        message: "Error al verificar permisos",
      });
    }
  };
}

/**
 * Middleware: Requiere rol de administrador
 * @param {Function} handler - Handler de la API
 * @returns {Function} Handler protegido
 */
export function requireAdmin(handler) {
  return async (req, res) => {
    try {
      const { userId } = getAuth(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: "No autenticado",
          message: "Debes iniciar sesión",
        });
      }

      const esAdmin = await isAdmin(req);

      if (!esAdmin) {
        return res.status(403).json({
          success: false,
          error: "Acceso denegado",
          message: "Solo administradores pueden acceder a este recurso",
        });
      }

      // Usuario es admin, continuar
      return await handler(req, res);
    } catch (error) {
      console.error("❌ Error en middleware requireAdmin:", error);
      return res.status(500).json({
        success: false,
        error: "Error del servidor",
        message: "Error al verificar permisos de administrador",
      });
    }
  };
}

/**
 * Middleware: Requiere ser dueño del recurso O administrador
 * @param {Function} handler - Handler de la API
 * @param {Function} getOwnerId - Función que extrae el ID del dueño del recurso
 * @returns {Function} Handler protegido
 */
export function requireOwnershipOrAdmin(handler, getOwnerId) {
  return async (req, res) => {
    try {
      const { userId } = getAuth(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: "No autenticado",
          message: "Debes iniciar sesión",
        });
      }

      // Verificar si es admin primero
      const esAdmin = await isAdmin(req);
      
      if (esAdmin) {
        // Admin tiene acceso total
        return await handler(req, res);
      }

      // No es admin, verificar si es el dueño
      const resourceOwnerId = await getOwnerId(req);
      const esDueno = await isResourceOwner(req, resourceOwnerId);

      if (!esDueno) {
        return res.status(403).json({
          success: false,
          error: "Acceso denegado",
          message: "Solo puedes acceder a tus propios recursos",
        });
      }

      // Es el dueño, continuar
      return await handler(req, res);
    } catch (error) {
      console.error("❌ Error en middleware requireOwnershipOrAdmin:", error);
      return res.status(500).json({
        success: false,
        error: "Error del servidor",
        message: "Error al verificar permisos",
      });
    }
  };
}
