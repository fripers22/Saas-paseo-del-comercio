import { userSyncRepository } from '../../infrastructure/repositories/user-sync.repository.js';

export async function getUserByIdUseCase(rawUserId, repo = userSyncRepository) {
  const userId = Number.parseInt(rawUserId, 10);
  if (Number.isNaN(userId)) {
    return { statusCode: 400, body: { success: false, error: 'ID de usuario inválido' } };
  }

  const usuario = await repo.getUserById(userId);
  if (!usuario) {
    return { statusCode: 404, body: { success: false, error: 'Usuario no encontrado' } };
  }

  return {
    statusCode: 200,
    body: {
      success: true,
      data: {
        id: usuario.id,
        nombre_completo: usuario.nombre_completo,
        email: usuario.email,
        telefono: usuario.telefono,
        perfil_publico: usuario.perfil_publico
      }
    }
  };
}