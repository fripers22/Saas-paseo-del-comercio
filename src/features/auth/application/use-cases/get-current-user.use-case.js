import { getCurrentSyncedUserUseCase } from './sync-user.use-case.js';

function mapUserPayload(usuario = {}) {
  return {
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
    rol: usuario.rol || 'cliente',
    rol_info: usuario.rol_info || null
  };
}

export async function getCurrentUserUseCase(clerkUserId, clerkEmail = null) {
  if (!clerkUserId) {
    return {
      statusCode: 401,
      body: { error: 'No autenticado', message: 'Debes iniciar sesión para acceder a este recurso' }
    };
  }

  const result = await getCurrentSyncedUserUseCase(clerkUserId, clerkEmail);

  if (result.statusCode === 404) {
    return {
      statusCode: 404,
      body: {
        error: 'Usuario no encontrado',
        message: 'Este usuario no está registrado en la base de datos',
        clerkUserId
      }
    };
  }

  return {
    statusCode: result.statusCode,
    body: {
      success: true,
      usuario: mapUserPayload(result.body.usuario),
      isNewUser: result.body.isNewUser || false,
      message: result.body.message || 'Usuario encontrado'
    }
  };
}