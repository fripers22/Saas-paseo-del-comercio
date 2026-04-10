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
  const requestId = `sync-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const inicio = Date.now();

  const log = (nivel, mensaje, extra = {}) => {
    const payload = {
      requestId,
      method: req.method,
      url: req.url,
      ...extra
    };

    if (nivel === 'error') {
      console.error(`❌ [API/usuarios/sync] ${mensaje}`, payload);
      return;
    }

    if (nivel === 'warn') {
      console.warn(`⚠️ [API/usuarios/sync] ${mensaje}`, payload);
      return;
    }

    console.log(`ℹ️ [API/usuarios/sync] ${mensaje}`, payload);
  };

  res.setHeader('X-Debug-Request-Id', requestId);

  try {
    const { userId } = getAuth(req);
    const cookieHeader = req.headers?.cookie || '';

    log('info', 'Request recibida', {
      userId: userId || null,
      hasCookieHeader: cookieHeader.length > 0,
      cookieNames: cookieHeader
        ? cookieHeader.split(';').map((c) => c.trim().split('=')[0]).slice(0, 8)
        : []
    });

    if (!userId) {
      log('warn', 'Sin sesión de Clerk en request');
      // Retornar 200 con respuesta neutral para no generar errores en consola
      // durante SSR/hidratación cuando Clerk aún no está completamente listo
      return res.status(200).json({ 
        success: false,
        message: 'Usuario no autenticado',
        authenticated: false
      });
    }

    // GET - Obtener datos del usuario actual
    if (req.method === 'GET') {
      log('info', 'Delegando a handleGetUser', { clerkUserId: userId });
      return await handleGetUser(userId, res);
    }

    // POST - Sincronizar usuario con base de datos
    if (req.method === 'POST') {
      log('info', 'Delegando a handleSyncUser', { clerkUserId: userId });
      return await handleSyncUser(userId, req.body, res);
    }

    // Método no permitido
    log('warn', 'Método no permitido', { allowed: ['GET', 'POST'] });
    return res.status(405).json({ 
      error: 'Método no permitido',
      allowed: ['GET', 'POST']
    });

  } catch (error) {
    log('error', 'Error general del endpoint', {
      error: error.message,
      stack: error.stack
    });
    return res.status(500).json({ 
      error: 'Error del servidor',
      message: error.message
    });
  } finally {
    log('info', 'Fin de request', {
      duracionMs: Date.now() - inicio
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
      authenticated: true,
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
    const normalizedEmail = typeof userData?.email === 'string'
      ? userData.email.trim().toLowerCase()
      : '';

    // Verificar si el usuario ya existe
    let existingUser = await UsuarioModel.getUsuarioByClerkId(clerkUserId);

    if (existingUser) {
      // Usuario existe - actualizar último login
      const updatedUser = await UsuarioModel.updateUsuario(existingUser.id, {
        ultimo_login: new Date().toISOString(),
        nombre_completo: userData.nombre_completo || existingUser.nombre_completo,
        email: normalizedEmail || existingUser.email,
        telefono: userData.telefono || existingUser.telefono,
      });

      // Obtener rol
      let rol = null;
      if (updatedUser.roles_id) {
        rol = await RolesModel.getRolById(updatedUser.roles_id);
      }
      
      return res.status(200).json({
        success: true,
        authenticated: true,
        message: 'Usuario actualizado correctamente',
        isNewUser: false,
        usuario: {
          ...updatedUser,
          rol: rol?.rol || 'cliente',
          rol_info: rol
        }
      });
    }

    // Verificar si ya existe usuario con ese email
    let existingByEmail = null;
    if (normalizedEmail) {
      existingByEmail = await UsuarioModel.getUsuarioByEmail(normalizedEmail);
    }
    if (existingByEmail) {
      // Usuario existe por email, actualizar clerk_user_id si es necesario
      if (!existingByEmail.clerk_user_id && clerkUserId) {
        await UsuarioModel.updateUsuario(existingByEmail.id, { clerk_user_id: clerkUserId });
      }
      // Actualizar último login y otros datos
      const updatedUser = await UsuarioModel.updateUsuario(existingByEmail.id, {
        ultimo_login: new Date().toISOString(),
        nombre_completo: userData.nombre_completo || existingByEmail.nombre_completo,
        telefono: userData.telefono || existingByEmail.telefono,
      });
      let rol = null;
      if (updatedUser.roles_id) {
        rol = await RolesModel.getRolById(updatedUser.roles_id);
      }
      return res.status(200).json({
        success: true,
        authenticated: true,
        message: 'Usuario actualizado correctamente (por email)',
        isNewUser: false,
        usuario: {
          ...updatedUser,
          rol: rol?.rol || 'cliente',
          rol_info: rol
        }
      });
    }

    // Usuario nuevo - obtener rol de cliente
    const rolCliente = await RolesModel.getRolByTipo('cliente');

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
      email: normalizedEmail,
      telefono: userData.telefono || '', // String vacío en lugar de null
      roles_id: rolCliente.id,
      fecha_registro: new Date().toISOString(),
      ultimo_login: new Date().toISOString(),
      perfil_publico: true,
      estado_usuario: 'activo'
    };

    let newUser;
    try {
      newUser = await UsuarioModel.createUsuario(newUserData);
    } catch (createError) {
      const isUniqueViolation = createError?.code === '23505'
        || String(createError?.message || '').includes('duplicate key value');

      if (!isUniqueViolation) {
        throw createError;
      }

      // Recuperación idempotente ante carrera o duplicado por email.
      let recoveredUser = await UsuarioModel.getUsuarioByClerkId(clerkUserId);
      if (!recoveredUser && normalizedEmail) {
        recoveredUser = await UsuarioModel.getUsuarioByEmail(normalizedEmail);
      }

      if (!recoveredUser) {
        throw createError;
      }

      if (!recoveredUser.clerk_user_id) {
        recoveredUser = await UsuarioModel.updateUsuario(recoveredUser.id, {
          clerk_user_id: clerkUserId,
        });
      }

      const rolRecuperado = recoveredUser.roles_id
        ? await RolesModel.getRolById(recoveredUser.roles_id)
        : null;

      return res.status(200).json({
        success: true,
        authenticated: true,
        message: 'Usuario sincronizado correctamente (recuperado por duplicado).',
        isNewUser: false,
        usuario: {
          ...recoveredUser,
          rol: rolRecuperado?.rol || 'cliente',
          rol_info: rolRecuperado,
        }
      });
    }

    return res.status(201).json({
      success: true,
      authenticated: true,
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
