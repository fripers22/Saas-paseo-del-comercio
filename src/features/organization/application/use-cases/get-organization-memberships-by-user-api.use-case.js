import {
  getMembershipsByUserId,
  getUserIdByClerkId
} from '../../infrastructure/repositories/organization-api-read.repository.js';

export async function getOrganizationMembershipsByUserApiUseCase(method, query = {}) {
  if (method !== 'GET') {
    return {
      status: 405,
      body: {
        success: false,
        message: 'Metodo no permitido. Solo GET esta soportado.'
      }
    };
  }

  const incomingId = query.clerk_id || query.usuario_id;

  if (!incomingId) {
    return {
      status: 400,
      body: {
        success: false,
        message: 'El parametro clerk_id o usuario_id es requerido'
      }
    };
  }

  let userId = incomingId;

  if (String(incomingId).startsWith('user_')) {
    userId = await getUserIdByClerkId(incomingId);

    if (!userId) {
      return {
        status: 200,
        body: {
          success: true,
          data: [],
          count: 0,
          message: 'Usuario no encontrado en la base de datos'
        }
      };
    }
  }

  const memberships = await getMembershipsByUserId(userId);

  return {
    status: 200,
    body: {
      success: true,
      data: memberships,
      count: memberships.length
    }
  };
}
