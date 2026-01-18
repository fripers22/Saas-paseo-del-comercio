/**
 * =========================================
 * API: VERIFICAR ROL DE USUARIO
 * =========================================
 * 
 * Endpoint para verificar si el usuario actual tiene un rol específico
 * 
 * @route GET /api/usuarios/has-role?role=admin
 */

import { getAuth } from '@clerk/nextjs/server';
import { UsuarioModel, RolesModel } from '../../../backend/supabase/models';

export default async function handler(req, res) {
  // Solo permitir GET
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      error: 'Método no permitido',
      allowed: ['GET']
    });
  }

  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({ 
        error: 'No autenticado',
        hasRole: false
      });
    }

    const { role } = req.query;

    if (!role) {
      return res.status(400).json({ 
        error: 'Parámetro "role" requerido',
        message: 'Debes especificar el rol a verificar (admin, propietario, cliente)'
      });
    }

    // Buscar usuario en Supabase
    const usuario = await UsuarioModel.getByClerkId(userId);

    if (!usuario) {
      return res.status(404).json({ 
        error: 'Usuario no encontrado',
        hasRole: false
      });
    }

    // Obtener información del rol
    let userRole = null;
    if (usuario.roles_id) {
      try {
        userRole = await RolesModel.getById(usuario.roles_id);
      } catch (error) {
        console.warn('⚠️ Error obteniendo rol:', error);
      }
    }

    const hasRole = userRole?.rol === role;

    return res.status(200).json({
      success: true,
      hasRole,
      currentRole: userRole?.rol || 'cliente',
      requestedRole: role
    });

  } catch (error) {
    console.error('❌ Error en API /usuarios/has-role:', error);
    return res.status(500).json({ 
      error: 'Error del servidor',
      message: error.message,
      hasRole: false
    });
  }
}
