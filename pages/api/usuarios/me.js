/**
 * =========================================
 * API: OBTENER USUARIO ACTUAL
 * =========================================
 * 
 * Endpoint para obtener los datos del usuario autenticado
 * 
 * @route GET /api/usuarios/me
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
        message: 'Debes iniciar sesión para acceder a este recurso'
      });
    }

    // Buscar usuario en Supabase
    const usuario = await UsuarioModel.getByClerkId(userId);

    if (!usuario) {
      return res.status(404).json({ 
        error: 'Usuario no encontrado',
        message: 'Este usuario no está registrado en la base de datos',
        clerkUserId: userId
      });
    }

    // Obtener información del rol
    let rol = null;
    if (usuario.roles_id) {
      try {
        rol = await RolesModel.getById(usuario.roles_id);
      } catch (error) {
        console.warn('⚠️ Error obteniendo rol:', error);
      }
    }

    return res.status(200).json({
      success: true,
      usuario: {
        id: usuario.id,
        clerk_user_id: usuario.clerk_user_id,
        nombre_completo: usuario.nombre_completo,
        email: usuario.email,
        telefono: usuario.telefono,
        fecha_registro: usuario.fecha_registro,
        ultimo_login: usuario.ultimo_login,
        perfil_publico: usuario.perfil_publico,
        estado_usuario: usuario.estado_usuario,
        roles_id: usuario.roles_id,
        rol: rol?.rol || 'cliente',
        rol_info: rol
      }
    });

  } catch (error) {
    console.error('❌ Error en API /usuarios/me:', error);
    return res.status(500).json({ 
      error: 'Error del servidor',
      message: error.message
    });
  }
}
