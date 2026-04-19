import { getCurrentSyncedUserUseCase } from './sync-user.use-case.js';

export async function verifyCurrentUserRoleUseCase(clerkUserId, role) {
  if (!clerkUserId) {
    return { statusCode: 401, body: { error: 'No autenticado', hasRole: false } };
  }

  if (!role) {
    return {
      statusCode: 400,
      body: {
        error: 'Parámetro "role" requerido',
        message: 'Debes especificar el rol a verificar (admin, propietario, cliente)'
      }
    };
  }

  const result = await getCurrentSyncedUserUseCase(clerkUserId);

  if (result.statusCode === 404) {
    return { statusCode: 404, body: { error: 'Usuario no encontrado', hasRole: false } };
  }

  const currentRole = result.body?.usuario?.rol || 'cliente';

  return {
    statusCode: 200,
    body: {
      success: true,
      hasRole: currentRole === role,
      currentRole,
      requestedRole: role
    }
  };
}