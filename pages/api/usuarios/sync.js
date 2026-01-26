/**
 * =========================================
 * API: SINCRONIZACIÓN DE USUARIOS
 * =========================================
 * 
 * Endpoint para sincronizar usuarios de Clerk con Supabase
 * 
 * @route POST /api/usuarios/sync
 * @route GET /api/usuarios/me
 */

import { getAuth } from '@clerk/nextjs/server';
import { UsuarioModel, RolesModel } from '../../../backend/supabase/models';

export default async function handler(req, res) {
  try {
    console.log('🔄 [Sync] Endpoint llamado:', { method: req.method });
    
    const { userId } = getAuth(req);
    console.log('🔐 [Sync] ClerkId:', userId);

    if (!userId) {
      console.log('❌ [Sync] Usuario no autenticado');
      return res.status(401).json({ 
        error: 'No autenticado',
        message: 'Debes iniciar sesión para acceder a este recurso'
      });
    }

    // GET - Obtener datos del usuario actual
    if (req.method === 'GET') {
      return await handleGetUser(userId, res);
    }

    // POST - Sincronizar usuario con base de datos
    if (req.method === 'POST') {
      console.log('📝 [Sync] Body recibido:', req.body);
      return await handleSyncUser(userId, req.body, res);
    }

    // Método no permitido
    return res.status(405).json({ 
      error: 'Método no permitido',
      allowed: ['GET', 'POST']
    });

  } catch (error) {
    console.error('❌ [Sync] Error:', error);
    return res.status(500).json({ 
      error: 'Error del servidor',
      message: error.message
    });
  }
}

/**
 * GET - Obtener datos del usuario actual desde Supabase
 */
async function handleGetUser(clerkUserId, res) {
  try {
    // Buscar usuario en Supabase por Clerk ID
    const usuario = await UsuarioModel.getUsuarioByClerkId(clerkUserId);

    if (!usuario) {
      return res.status(404).json({ 
        error: 'Usuario no encontrado',
        message: 'Este usuario no está registrado en la base de datos'
      });
    }

    // Obtener información del rol
    let rol = null;
    if (usuario.roles_id) {
      rol = await RolesModel.getRolById(usuario.roles_id);
    }

    return res.status(200).json({
      success: true,
      usuario: {
        ...usuario,
        rol: rol?.rol || 'cliente',
        rol_info: rol
      }
    });

  } catch (error) {
    throw error;
  }
}

/**
 * POST - Sincronizar/Crear usuario en Supabase
 */
async function handleSyncUser(clerkUserId, userData, res) {
  try {
    console.log('👤 [Sync] Buscando usuario existente con clerk_user_id:', clerkUserId);
    
    // Verificar si el usuario ya existe
    let existingUser = await UsuarioModel.getUsuarioByClerkId(clerkUserId);
    console.log('🔍 [Sync] Usuario encontrado:', existingUser ? 'SÍ' : 'NO');

    if (existingUser) {
      console.log('🔄 [Sync] Actualizando usuario existente:', existingUser.id);
      
      // Usuario existe - actualizar último login
      const updatedUser = await UsuarioModel.updateUsuario(existingUser.id, {
        ultimo_login: new Date().toISOString(),
        nombre_completo: userData.nombre_completo || existingUser.nombre_completo,
        email: userData.email || existingUser.email,
        telefono: userData.telefono || existingUser.telefono,
      });

      // Obtener rol
      let rol = null;
      if (updatedUser.roles_id) {
        rol = await RolesModel.getRolById(updatedUser.roles_id);
      }

      console.log('✅ [Sync] Usuario actualizado correctamente');
      
      return res.status(200).json({
        success: true,
        message: 'Usuario actualizado correctamente',
        isNewUser: false,
        usuario: {
          ...updatedUser,
          rol: rol?.rol || 'cliente',
          rol_info: rol
        }
      });
    }

    console.log('➕ [Sync] Creando nuevo usuario...');
    
    // Usuario nuevo - obtener rol de cliente
    const rolCliente = await RolesModel.getRolByTipo('cliente');
    console.log('🎭 [Sync] Rol cliente:', rolCliente ? rolCliente.id : 'NO ENCONTRADO');

    if (!rolCliente) {
      console.error('❌ [Sync] Rol cliente no existe en DB');
      return res.status(500).json({
        error: 'Error de configuración',
        message: 'El rol "cliente" no existe en la base de datos'
      });
    }

    // Crear nuevo usuario con rol de cliente
    const newUserData = {
      clerk_user_id: clerkUserId,
      nombre_completo: userData.nombre_completo || userData.fullName || '',
      email: userData.email || '',
      telefono: userData.telefono || '', // String vacío en lugar de null
      roles_id: rolCliente.id,
      fecha_registro: new Date().toISOString(),
      ultimo_login: new Date().toISOString(),
      perfil_publico: true,
      estado_usuario: 'activo'
    };
    
    console.log('📋 [Sync] Datos para crear usuario:', newUserData);
    
    const newUser = await UsuarioModel.createUsuario(newUserData);
    console.log('✅ [Sync] Usuario creado correctamente:', newUser?.id);

    return res.status(201).json({
      success: true,
      message: 'Usuario creado correctamente',
      isNewUser: true,
      usuario: {
        ...newUser,
        rol: 'cliente',
        rol_info: rolCliente
      }
    });

  } catch (error) {
    console.error('❌ [Sync] Error al sincronizar usuario:', error);
    throw error;
  }
}
