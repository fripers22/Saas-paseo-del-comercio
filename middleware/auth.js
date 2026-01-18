/**
 * =========================================
 * MIDDLEWARE: PROTECCIÓN DE RUTAS
 * =========================================
 * 
 * Helpers para proteger rutas API por roles
 * 
 * @module middleware/auth
 */

import { getAuth } from '@clerk/nextjs/server';
import { UsuarioModel, RolesModel } from '../../backend/supabase/models';

/**
 * Verifica que el usuario esté autenticado
 * @param {Object} req - Request object
 * @returns {Promise<Object>} { authenticated: boolean, userId: string }
 */
export async function requireAuth(req) {
  const { userId } = getAuth(req);

  if (!userId) {
    return { authenticated: false, userId: null };
  }

  return { authenticated: true, userId };
}

/**
 * Verifica que el usuario tenga un rol específico
 * @param {Object} req - Request object
 * @param {string} requiredRole - Rol requerido ('admin', 'propietario', 'cliente')
 * @returns {Promise<Object>} { authorized: boolean, user: Object, role: string }
 */
export async function requireRole(req, requiredRole) {
  const { authenticated, userId } = await requireAuth(req);

  if (!authenticated) {
    return { 
      authorized: false, 
      user: null, 
      role: null,
      error: 'No autenticado'
    };
  }

  try {
    // Obtener usuario de Supabase
    const usuario = await UsuarioModel.getByClerkId(userId);

    if (!usuario) {
      return { 
        authorized: false, 
        user: null, 
        role: null,
        error: 'Usuario no encontrado en la base de datos'
      };
    }

    // Obtener rol
    let userRole = null;
    if (usuario.roles_id) {
      userRole = await RolesModel.getById(usuario.roles_id);
    }

    const currentRole = userRole?.rol || 'cliente';

    // Verificar si tiene el rol requerido
    const hasRequiredRole = currentRole === requiredRole;

    return {
      authorized: hasRequiredRole,
      user: usuario,
      role: currentRole,
      error: hasRequiredRole ? null : `Rol requerido: ${requiredRole}, rol actual: ${currentRole}`
    };

  } catch (error) {
    console.error('❌ Error verificando rol:', error);
    return { 
      authorized: false, 
      user: null, 
      role: null,
      error: 'Error verificando permisos'
    };
  }
}

/**
 * Verifica que el usuario tenga uno de los roles especificados
 * @param {Object} req - Request object
 * @param {Array<string>} allowedRoles - Roles permitidos
 * @returns {Promise<Object>} { authorized: boolean, user: Object, role: string }
 */
export async function requireAnyRole(req, allowedRoles) {
  const { authenticated, userId } = await requireAuth(req);

  if (!authenticated) {
    return { 
      authorized: false, 
      user: null, 
      role: null,
      error: 'No autenticado'
    };
  }

  try {
    const usuario = await UsuarioModel.getByClerkId(userId);

    if (!usuario) {
      return { 
        authorized: false, 
        user: null, 
        role: null,
        error: 'Usuario no encontrado'
      };
    }

    let userRole = null;
    if (usuario.roles_id) {
      userRole = await RolesModel.getById(usuario.roles_id);
    }

    const currentRole = userRole?.rol || 'cliente';
    const hasAllowedRole = allowedRoles.includes(currentRole);

    return {
      authorized: hasAllowedRole,
      user: usuario,
      role: currentRole,
      error: hasAllowedRole ? null : `Roles permitidos: ${allowedRoles.join(', ')}, rol actual: ${currentRole}`
    };

  } catch (error) {
    console.error('❌ Error verificando roles:', error);
    return { 
      authorized: false, 
      user: null, 
      role: null,
      error: 'Error verificando permisos'
    };
  }
}

/**
 * Wrapper para handlers de API con autenticación requerida
 * @param {Function} handler - Handler original
 * @returns {Function} Handler con autenticación
 */
export function withAuth(handler) {
  return async (req, res) => {
    const { authenticated, userId } = await requireAuth(req);

    if (!authenticated) {
      return res.status(401).json({ 
        error: 'No autenticado',
        message: 'Debes iniciar sesión para acceder a este recurso'
      });
    }

    // Agregar userId al request para uso en el handler
    req.userId = userId;
    return handler(req, res);
  };
}

/**
 * Wrapper para handlers de API con rol específico requerido
 * @param {Function} handler - Handler original
 * @param {string} requiredRole - Rol requerido
 * @returns {Function} Handler con autorización
 */
export function withRole(handler, requiredRole) {
  return async (req, res) => {
    const { authorized, user, role, error } = await requireRole(req, requiredRole);

    if (!authorized) {
      return res.status(error === 'No autenticado' ? 401 : 403).json({ 
        error: error || 'No autorizado',
        message: error || `Se requiere el rol "${requiredRole}" para acceder a este recurso`
      });
    }

    // Agregar datos de usuario al request
    req.user = user;
    req.userRole = role;
    return handler(req, res);
  };
}

/**
 * Wrapper para handlers de API con múltiples roles permitidos
 * @param {Function} handler - Handler original
 * @param {Array<string>} allowedRoles - Roles permitidos
 * @returns {Function} Handler con autorización
 */
export function withAnyRole(handler, allowedRoles) {
  return async (req, res) => {
    const { authorized, user, role, error } = await requireAnyRole(req, allowedRoles);

    if (!authorized) {
      return res.status(error === 'No autenticado' ? 401 : 403).json({ 
        error: error || 'No autorizado',
        message: error || `Se requiere uno de estos roles: ${allowedRoles.join(', ')}`
      });
    }

    req.user = user;
    req.userRole = role;
    return handler(req, res);
  };
}

export default {
  requireAuth,
  requireRole,
  requireAnyRole,
  withAuth,
  withRole,
  withAnyRole,
};
